import test from 'node:test';
import assert from 'node:assert/strict';
import { Attachments,storageClient,Fault } from '../service/attachments.mjs';
import { server } from '../service/server.mjs';
const a={tenant:'a',sub:'organizer',roles:['nextvote.view']},b={...a,sub:'participant'},c={...a,sub:'other'};
test('resource grants, response privacy, immutable source references and revocation',async()=>{
  const resource={id:'form',revision:'1',tenant:'a',mode:'information',title:'Pilot',openUntil:'2099-01-01',organizers:['organizer'],participants:['participant','other']};
  const bytes=Buffer.from('%PDF-1.4\n%%EOF'),objects=new Map();
  const storage={intent:async i=>({...i,objectId:'obj-'+i.requestKey,version:'v1'}),status:async()=>({state:'ready'}),upload:async(row,scope,data)=>{objects.set(row.object_id,data);return {objectId:row.object_id,version:row.version,state:'ready'};},download:async row=>objects.get(row.object_id)};
  const svc=new Attachments(':memory:',()=>({resources:[resource]}),storage);
  const ref=await svc.upload(a,'form','1','first','guide.pdf','application/pdf',bytes);
  const response=await svc.upload(b,'form','1','second','response.pdf','application/pdf',bytes);
  assert.deepEqual((await svc.download(c,ref.id)).bytes,bytes);
  await assert.rejects(svc.download(c,response.id),{status:404});
  await assert.rejects(svc.download({...b,tenant:'b'},response.id),{status:404});
  assert.deepEqual((await svc.download(a,response.id)).bytes,bytes);
  resource.participants=['other'];
  await assert.rejects(svc.download(b,response.id),{status:404});
  await assert.rejects(svc.upload(b,'form','1','third','x.pdf','application/pdf',bytes),{status:404});
  resource.mode='secret_ballot';assert.deepEqual(svc.resources(a),[]);
  svc.db.close();
});
test('bridge sends only service credential and exact scope, not browser token',async()=>{
  const seen=[];const client=storageClient({base:'http://storage:8099',token:async()=> 'service-token',fetcher:async(url,opts)=>{seen.push({url,opts});return new Response(JSON.stringify({state:'ready'}));}});
  await client.upload({object_id:'id',media:'application/pdf'},{actor:'a',resource:'f',revision:'1',version:'v',purpose:'response_attachment'},Buffer.from('data'));
  assert.equal(seen[0].opts.headers.authorization,'Bearer service-token');assert.equal(seen[0].url.pathname,'/api/nextstorage/objects/id/content');assert.equal(JSON.parse(Buffer.from(seen[0].opts.headers['x-nextstorage-scope'],'base64url')).actor,'a');
});

test('standalone NextVote lists authorized metadata without starting NextStorage', async () => {
  const resource={id:'form',revision:'1',tenant:'a',mode:'information',title:'Pilot',openUntil:'2099-01-01',organizers:['organizer'],participants:['participant']};
  let tokenCalls=0;
  const svc=new Attachments(':memory:',()=>({resources:[resource]}),storageClient({
    token:async()=>{tokenCalls++;throw Error('No storage token should be requested');},
  }));
  try {
    assert.equal(svc.attachmentsConfigured,false);
    assert.deepEqual(svc.resources(a).map(r=>[r.id,r.canUpload]),[['form',false]]);
    assert.deepEqual(await svc.list(a,'form','1'),{items:[]});
    await assert.rejects(svc.upload(a,'form','1','entry','sample.pdf','application/pdf',Buffer.from('sample')),{status:503,code:'storage_not_configured'});
    await assert.rejects(svc.upload(c,'form','1','entry','sample.pdf','application/pdf',Buffer.from('sample')),{status:404});
    assert.equal(tokenCalls,0);
    assert.throws(()=>storageClient({base:'ftp://storage',token:async()=>''}),/Invalid storage URL/);
  } finally { svc.db.close(); }
});

test('HTTP service starts without NextStorage; the authorization gate still runs', async () => {
  const resource={id:'form',revision:'1',tenant:'a',mode:'information',title:'Pilot',openUntil:'2099-01-01',organizers:['organizer']};
  const service=new Attachments(':memory:',()=>({resources:[resource]}),storageClient({}));
  const app=server(service,async request=>{
    if(request.headers.authorization!=='Bearer fixture')throw new Fault(401,'authentication_required');
    return a;
  });
  try {
    await new Promise((resolve,reject)=>{app.once('error',reject);app.listen(0,'127.0.0.1',resolve);});
    const base='http://127.0.0.1:'+app.address().port+'/api/nextvote';
    const health=await fetch(base+'/health');
    assert.deepEqual(await health.json(),{status:'alive',attachmentsConfigured:false});
    let result=await fetch(base+'/attachment-resources');
    assert.equal(result.status,401);
    await result.body.cancel();
    result=await fetch(base+'/attachment-resources',{headers:{authorization:'Bearer fixture'}});
    assert.equal(result.status,200);
    assert.equal((await result.json()).items[0].canUpload,false);
    result=await fetch(base+'/resources/form/revisions/1/attachments',{method:'POST',headers:{authorization:'Bearer fixture'},body:'unused'});
    assert.equal(result.status,503);
    assert.equal((await result.json()).code,'storage_not_configured');
  } finally {
    if(app.listening) await new Promise(resolve=>app.close(resolve));
    service.db.close();
  }
});
