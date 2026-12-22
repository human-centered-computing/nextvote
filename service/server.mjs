import { createServer } from 'node:http';
import { readFileSync,mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { Attachments,storageClient,MAX,Fault } from './attachments.mjs';
import { Polls } from './polls.mjs';

async function jsonBody(req){
  if(!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']??''))throw new Fault(415,'invalid_content_type');
  let size=0;const chunks=[];
  for await(const chunk of req){size+=chunk.length;if(size>65536)throw new Fault(413,'payload_too_large');chunks.push(chunk);}
  try{const value=JSON.parse(Buffer.concat(chunks,size));if(!value||typeof value!=='object'||Array.isArray(value))throw Error();return value;}catch{throw new Fault(400,'invalid_json');}
}
export function identity({issuer,tokenUrl,introspectionUrl,clientId,secret,tenant,browserClients,fetcher=fetch}){
  if(!issuer||!tokenUrl||!introspectionUrl||!clientId||!secret||!tenant||!browserClients?.length)throw Error('Missing identity settings');
  async function oidc(url,form){
    const r=await fetcher(url,{method:'POST',headers:{'content-type':'application/x-www-form-urlencoded',authorization:'Basic '+Buffer.from(clientId+':'+secret).toString('base64')},body:new URLSearchParams(form),redirect:'error',signal:AbortSignal.timeout(5000)});
    if(!r.ok)throw new Fault(503,'identity_unavailable');return r.json();
  }
  return {
    token:async()=>{const data=await oidc(tokenUrl,{grant_type:'client_credentials'});if(typeof data.access_token!=='string')throw new Fault(503,'identity_unavailable');return data.access_token;},
    authenticate:async req=>{
      const t=/^Bearer ([A-Za-z0-9_.-]+)$/.exec(req.headers.authorization??'')?.[1];if(!t||t.length>16000)throw new Fault(401,'authentication_required');
      const c=await oidc(introspectionUrl,{token:t,token_type_hint:'access_token'});
      if(c.active!==true||c.iss!==issuer||!Number.isFinite(c.exp)||c.exp<=Date.now()/1000||!(Array.isArray(c.aud)?c.aud:[c.aud]).includes('nextvote')||c.tenant_id!==tenant||!browserClients.includes(c.azp)||typeof c.sub!=='string'||!Array.isArray(c.realm_access?.roles))throw new Fault(403,'permission_denied');
      return {tenant,sub:c.sub,roles:c.realm_access.roles};
    }
  };
}
export function server(service,authenticate,polls){
  let active=0;
  return createServer(async(req,res)=>{
    const reply=(status,data)=>{res.writeHead(status,{'content-type':'application/json','cache-control':'no-store','x-content-type-options':'nosniff'});res.end(JSON.stringify(data));};
    try{
      if(req.method==='GET'&&req.url==='/api/nextvote/health')return reply(200,{status:'alive',attachmentsConfigured:service.attachmentsConfigured});
      if(active>=4)throw new Fault(429,'busy');active++;
      try{
        const u=await authenticate(req),url=new URL(req.url,'http://localhost'),path=url.pathname;
        if(polls&&req.method==='GET'&&path==='/api/nextvote/poll-audience')
          return reply(200,{items:polls.audience(u,url.searchParams.get('query'))});
        if(polls&&path==='/api/nextvote/polls'){
          if(req.method==='GET')return reply(200,{items:polls.list(u)});
          if(req.method==='POST')return reply(201,polls.create(u,await jsonBody(req),req.headers['idempotency-key']));
        }
        const poll=/^\/api\/nextvote\/polls\/([0-9a-f-]{36})(?:\/(vote|close|handoff|publication-plan))?$/.exec(path);
        if(polls&&poll){
          if(req.method==='GET'&&!poll[2])return reply(200,polls.read(u,poll[1]));
          if(req.method==='GET'&&poll[2]==='handoff')return reply(200,polls.handoff(u,poll[1]));
          if(req.method==='POST'&&poll[2]==='vote')return reply(200,polls.vote(u,poll[1],(await jsonBody(req)).optionId));
          if(req.method==='PUT'&&poll[2]==='publication-plan')return reply(200,polls.planPublication(u,poll[1],(await jsonBody(req)).publishAt));
          if(req.method==='POST'&&poll[2]==='close')return reply(200,polls.close(u,poll[1]));
        }
        if(req.method==='GET'&&path==='/api/nextvote/attachment-resources')return reply(200,{items:service.resources(u)});
        const route=/^\/api\/nextvote\/resources\/([A-Za-z0-9_.:@-]+)\/revisions\/([A-Za-z0-9_.:@-]+)\/attachments$/.exec(path);
        if(route&&req.method==='GET')return reply(200,await service.list(u,route[1],route[2]));
        if(route&&req.method==='POST'){
          service.grant(u,route[1],route[2]);
          service.requireStorage();
          let size=0;const chunks=[];
          for await(const c of req){size+=c.length;if(size>MAX)throw new Fault(413,'file_too_large');chunks.push(c);}
          let name;try{name=decodeURIComponent(req.headers['x-filename']??'');}catch{throw new Fault(400,'invalid_file');}
          return reply(201,await service.upload(u,route[1],route[2],req.headers['x-request-key'],name,req.headers['content-type'],Buffer.concat(chunks,size)));
        }
        const d=/^\/api\/nextvote\/attachments\/([a-f0-9-]{36})\/download$/.exec(path);
        if(d&&req.method==='POST'){
          const result=await service.download(u,d[1]);if(res.destroyed)return;
          res.writeHead(200,{'content-type':result.type,'content-disposition':'attachment','content-length':result.bytes.length,'cache-control':'no-store','x-content-type-options':'nosniff','content-security-policy':"default-src 'none'; sandbox"});
          await new Promise(r=>{res.once('finish',r);res.once('close',r);res.end(result.bytes);});return;
        }
        throw new Fault(404,'endpoint_not_found');
      }finally{active--;}
    }catch(e){if(!res.headersSent)reply(e instanceof Fault?e.status:503,{code:e instanceof Fault?e.code:'unavailable'});else res.destroy();}
  });
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
  process.umask(0o077);
  const env=process.env,id=identity({issuer:env.NEXTID_ISSUER,tokenUrl:env.NEXTVOTE_TOKEN_URL,introspectionUrl:env.NEXTVOTE_INTROSPECTION_URL,clientId:env.NEXTVOTE_CLIENT_ID,secret:env.NEXTVOTE_CLIENT_SECRET,tenant:env.NEXTVOTE_TENANT,browserClients:(env.NEXTVOTE_BROWSER_CLIENTS??'').split(',').filter(Boolean)});
  const file=env.NEXTVOTE_DATABASE??'/data/attachments.sqlite';mkdirSync(dirname(file),{recursive:true});
  const registry=()=>JSON.parse(readFileSync(env.NEXTVOTE_RESOURCE_FILE??'/config/resources.json','utf8'));
  const service=new Attachments(file,registry,storageClient({base:env.NEXTSTORAGE_URL,token:id.token}));
  const pollFile=env.NEXTVOTE_POLL_DATABASE??'/data/polls.sqlite';mkdirSync(dirname(pollFile),{recursive:true});
  const polls=new Polls(pollFile,()=>JSON.parse(readFileSync(env.NEXTVOTE_POLL_AUDIENCE_FILE??'/config/poll-audience.json','utf8')));
  const app=server(service,id.authenticate,polls);app.requestTimeout=30000;app.headersTimeout=10000;app.listen(Number(env.PORT??8109),'0.0.0.0');
}
