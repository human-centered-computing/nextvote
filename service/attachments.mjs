import { createHash,randomUUID } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
export class Fault extends Error{constructor(status,code){super(code);this.status=status;this.code=code;}}
const check=(v,status,code)=>{if(!v)throw new Fault(status,code);};
const valid=s=>typeof s==='string'&&/^[A-Za-z0-9_.:@-]{1,160}$/.test(s);
export const MAX=10*1024*1024;
const types=['application/pdf','image/png','image/jpeg'];
export class Attachments{
  constructor(file,registry,storage,clock=Date.now){
    this.db=new DatabaseSync(file);this.registry=registry;this.storage=storage;this.clock=clock;
    this.db.exec(`PRAGMA journal_mode=WAL; CREATE TABLE IF NOT EXISTS attachments(id TEXT PRIMARY KEY,tenant TEXT NOT NULL, resource TEXT NOT NULL,revision TEXT NOT NULL,actor TEXT NOT NULL,purpose TEXT NOT NULL,name TEXT NOT NULL,object_id TEXT NOT NULL,version TEXT NOT NULL,checksum TEXT NOT NULL,size INTEGER NOT NULL,media TEXT NOT NULL,request_key TEXT NOT NULL, UNIQUE(tenant,resource,revision,actor,request_key));`);
  }
  grants(user){
    check(user.roles.includes('nextvote.view'),403,'permission_denied');
    return this.registry().resources.filter(r=>r.tenant===user.tenant&&r.mode==='information'&&valid(r.id)&&valid(r.revision)&&
      (r.organizers?.includes(user.sub)||r.participants?.includes(user.sub)));
  }
  grant(user,id,revision){
    const r=this.grants(user).find(x=>x.id===id&&x.revision===revision);
    check(r,404,'resource_not_found');return r;
  }
  canRead(user,r,row){return row.purpose==='reference_material'||row.actor===user.sub||r.organizers.includes(user.sub);}
  resources(user){return this.grants(user).map(r=>({id:r.id,revision:r.revision,title:r.title,canUpload:this.attachmentsConfigured&&Date.parse(r.openUntil)>this.clock(),purpose:r.organizers.includes(user.sub)?'reference_material':'response_attachment'}));}
  get attachmentsConfigured(){return this.storage.configured!==false;}
  requireStorage(){check(this.attachmentsConfigured,503,'storage_not_configured');}
  async list(user,id,revision){
    const r=this.grant(user,id,revision);
    const rows=this.db.prepare('SELECT * FROM attachments WHERE tenant=? AND resource=? AND revision=? ORDER BY rowid DESC LIMIT 100').all(user.tenant,id,revision).filter(row=>this.canRead(user,r,row));
    const out=[];
    for(const row of rows){
      let state='unknown';
      try{if(this.attachmentsConfigured){const ref=await this.storage.status(row,this.scope(user,row));if(ref.objectId===row.object_id&&ref.version===row.version)state=ref.state;}}catch{}
      const fresh=this.grant(user,id,revision);
      if(this.canRead(user,fresh,row))out.push({row,value:this.view(row,state)});
    }
    const final=this.grant(user,id,revision);return {items:out.filter(x=>this.canRead(user,final,x.row)).map(x=>x.value)};
  }
  view(r,state){return {id:r.id,name:r.name,mediaType:r.media,size:r.size,purpose:r.purpose,state};}
  scope(user,row){return {resource:row.resource,revision:row.revision,purpose:row.purpose,actor:user.sub,version:row.version};}
  async upload(user,id,revision,requestKey,name,media,bytes){
    const r=this.grant(user,id,revision);check(Date.parse(r.openUntil)>this.clock(),409,'resource_closed');
    this.requireStorage();
    check(valid(requestKey)&&typeof name==='string'&&name.length>0&&name.length<=160&&!/[\x00-\x1f\x7f/\\]/.test(name)&&types.includes(media)&&bytes.length>0&&bytes.length<=MAX,400,'invalid_file');
    const purpose=r.organizers.includes(user.sub)?'reference_material':'response_attachment';
    const checksum=createHash('sha256').update(bytes).digest('hex');
    const sourceKey=createHash('sha256').update(JSON.stringify([user.tenant,id,revision,user.sub,requestKey])).digest('hex');
    let row=this.db.prepare('SELECT * FROM attachments WHERE tenant=? AND resource=? AND revision=? AND actor=? AND request_key=?').get(user.tenant,id,revision,user.sub,requestKey);
    if(!row){
      const count=this.db.prepare('SELECT count(*) AS n FROM attachments WHERE tenant=? AND resource=? AND revision=? AND actor=?').get(user.tenant,id,revision,user.sub).n;
      check(count<10,409,'attachment_limit');
      const ref=await this.storage.intent({resource:id,revision,purpose,actor:user.sub,requestKey:sourceKey,mediaType:media,size:bytes.length,sha256:checksum});
      check(ref.resource===id&&ref.revision===revision&&ref.purpose===purpose&&ref.sha256===checksum&&ref.size===bytes.length&&ref.mediaType===media&&valid(ref.objectId)&&valid(ref.version),503,'storage_scope_invalid');
      const fresh=this.grant(user,id,revision);
      check(Date.parse(fresh.openUntil)>this.clock()&&(fresh.organizers.includes(user.sub)?'reference_material':'response_attachment')===purpose,403,'permission_changed');
      check(this.db.prepare('SELECT count(*) AS n FROM attachments WHERE tenant=? AND resource=? AND revision=? AND actor=?').get(user.tenant,id,revision,user.sub).n<10,409,'attachment_limit');
      this.db.prepare('INSERT OR IGNORE INTO attachments VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?)').run(randomUUID(),user.tenant,id,revision,user.sub,purpose,name,ref.objectId,ref.version,checksum,bytes.length,media,requestKey);
      row=this.db.prepare('SELECT * FROM attachments WHERE tenant=? AND resource=? AND revision=? AND actor=? AND request_key=?').get(user.tenant,id,revision,user.sub,requestKey);
    }
    check(row&&row.checksum===checksum&&row.name===name&&row.media===media&&row.size===bytes.length,409,'request_conflict');
    const current=this.grant(user,id,revision);
    check(Date.parse(current.openUntil)>this.clock()&&(current.organizers.includes(user.sub)?'reference_material':'response_attachment')===row.purpose,403,'permission_changed');
    const result=await this.storage.upload(row,this.scope(user,row),bytes);
    const final=this.grant(user,id,revision);
    check(this.canRead(user,final,row),403,'permission_changed');
    check(result.objectId===row.object_id&&result.version===row.version,503,'storage_scope_invalid');
    return this.view(row,result.state);
  }
  async download(user,id){
    const row=this.db.prepare('SELECT * FROM attachments WHERE tenant=? AND id=?').get(user.tenant,id);
    check(row,404,'attachment_not_found');
    const r=this.grant(user,row.resource,row.revision);check(this.canRead(user,r,row),404,'attachment_not_found');
    this.requireStorage();
    const bytes=await this.storage.download(row,this.scope(user,row));
    const fresh=this.grant(user,row.resource,row.revision);check(this.canRead(user,fresh,row),404,'attachment_not_found');
    check(bytes.length===row.size&&createHash('sha256').update(bytes).digest('hex')===row.checksum,503,'integrity_failure');
    return {bytes,type:row.media};
  }
}
export function storageClient({base,token,fetcher=fetch}){
  if(typeof base!=='string'||!base.trim()){
    const unavailable=async()=>{throw new Fault(503,'storage_not_configured');};
    return {configured:false,intent:unavailable,status:unavailable,upload:unavailable,download:unavailable};
  }
  const url=new URL(base);if(!['https:','http:'].includes(url.protocol)||url.username||url.password||url.pathname!=='/'||url.search||url.hash)throw Error('Invalid storage URL');
  async function call(path,body,method='POST',headers={}){
    const bearer=await token();
    const r=await fetcher(new URL('/api/nextstorage'+path,url),{method,headers:{authorization:'Bearer '+bearer,'content-type':'application/json',...headers},body:Buffer.isBuffer(body)?body:JSON.stringify(body),redirect:'error',signal:AbortSignal.timeout(45000)});
    if(!r.ok){await r.body?.cancel();throw new Fault([400,409,410,413,415,422,429].includes(r.status)?r.status:503,'storage_request_failed');}
    return r;
  }
  return {
    configured:true,
    intent:async body=>(await call('/intents',body)).json(),
    status:async(row,scope)=>(await call('/objects/'+row.object_id+'/status',scope)).json(),
    upload:async(row,scope,bytes)=>(await call('/objects/'+row.object_id+'/content',bytes,'PUT',{'content-type':row.media,'x-nextstorage-scope':Buffer.from(JSON.stringify(scope)).toString('base64url')})).json(),
    download:async(row,scope)=>{const r=await call('/objects/'+row.object_id+'/download',scope);let size=0;const chunks=[];for await(const c of r.body){size+=c.length;check(size<=row.size,503,'integrity_failure');chunks.push(c);}return Buffer.concat(chunks);}
  };
}
