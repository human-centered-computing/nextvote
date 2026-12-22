import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { once } from 'node:events';
import { Polls } from '../service/polls.mjs';
import { server } from '../service/server.mjs';

test('reviewed group and one or more people, private ballots and a persistent closed export',async () => {
  const tmp = mkdtempSync(join(tmpdir(),'nextvote-polls-'));
  const file = join(tmp,'polls.sqlite');
  const data = {
    tenant:'test-inst',
    people:[
      {id:'p1',subject:'alice-subject',label:'Test Alice',allowedCreatorSubjects:['organizer']},
      {id:'p2',subject:'bob-subject',label:'Test Bob',allowedCreatorSubjects:['organizer']},
      {id:'p3',subject:'other-subject',label:'Test Secret',allowedCreatorSubjects:['other-organizer']}
    ],
    groups:[
      {id:'g',label:'Test Group',personIds:['p1','p2'],allowedCreatorSubjects:['organizer']},
      {id:'g2',label:'Test Hidden Group',personIds:['p3'],allowedCreatorSubjects:['other-organizer']}
    ]
  };
  const everyone = ['nextvote.view'];
  const organizers = [...everyone,'nextvote.create','nextvote.update'];
  const owner = {tenant:data.tenant,sub:'organizer',roles:organizers};
  const alice = {tenant:data.tenant,sub:'alice-subject',roles:everyone};
  const bob = {tenant:data.tenant,sub:'bob-subject',roles:organizers};
  const outsider = {tenant:data.tenant,sub:'other-subject',roles:everyone};
  const external = {...alice,tenant:'other-inst'};
  const users = {owner,alice,bob,outsider,external};
  const db = new Polls(file,()=>data);
  const app = server({},req=>users[req.headers.authorization],db);
  app.listen(0,'127.0.0.1');
  await once(app,'listening');
  const request = async (user,path,method='GET',body,requestKey) => {
    const response = await fetch(`http://127.0.0.1:${app.address().port}/api/nextvote${path}`, {
      method,headers:{authorization:user,...(body?{'content-type':'application/json'}:{}),...(requestKey?{'idempotency-key':requestKey}:{})},
      body:body?JSON.stringify(body):undefined
    });
    return [response.status,await response.json()];
  };
  const input = {title:'Karar',question:'Karara katılıyor musunuz?',options:['Katılıyorum','Katılmıyorum']};
  try {
    assert.deepEqual(await request('owner','/poll-audience'),[200,{items:[]}]);
    const [searchStatus,{items}] = await request('owner','/poll-audience?query=test');
    assert.equal(searchStatus,200);
    assert.deepEqual(items.map(({id})=>id).sort(),['g','p1','p2']);
    assert.ok(items.every(item => !('subject' in item || 'subjects' in item)));
    assert.equal((await request('alice','/poll-audience?query=test'))[0],403);
    assert.equal((await request('owner','/polls','POST',{...input,audience:[{kind:'PERSON',id:'alice-subject'}]}))[0],400);
    assert.equal((await request('owner','/polls','POST',{...input,audience:[{kind:'GROUP',id:'g2'}]}))[0],400);
    assert.equal((await request('owner','/polls','POST',{...input,title:'<b>Karar</b>',audience:[{kind:'GROUP',id:'g'}]}))[0],400);

    const selection = [{kind:'GROUP',id:'g'},{kind:'PERSON',id:'p1'}];
    const [createStatus,created] = await request('owner','/polls','POST',{...input,audience:selection},'create-test');
    assert.equal(createStatus,201);
    const path = '/polls/'+created.id, yes=created.options[0].id, no=created.options[1].id;
    assert.equal(created.canVote,false);
    assert.equal(created.canClose,true);
    assert.equal(created.canHandoff,false);
    const [retryStatus,retried] = await request('owner','/polls','POST',{...input,title:' Karar ',audience:[...selection].reverse()},'create-test');
    assert.equal(retryStatus,201);
    assert.deepEqual(retried,created);
    assert.equal((await request('owner','/polls'))[1].items.length,1);
    assert.deepEqual(await request('owner','/polls','POST',{...input,title:'Different',audience:selection},'create-test'),[409,{code:'request_conflict'}]);
    assert.equal('participantCount' in created,false);
    const publishAt = new Date(Date.now()+86400000).toISOString();
    assert.equal((await request('owner',path+'/publication-plan','PUT',{publishAt}))[0],409);
    assert.equal((await request('owner',path+'/handoff'))[0],409);
    assert.equal((await request('owner',path+'/vote','POST',{optionId:yes}))[0],403);
    assert.deepEqual(await request('outsider','/polls'),[200,{items:[]}]);
    assert.equal((await request('external',path))[0],404);
    assert.equal((await request('outsider',path))[0],404);
    assert.equal((await request('bob',path+'/close','POST'))[0],403);

    // Later organization edits do not alter an ongoing poll's eligibility.
    data.groups[0].personIds = ['p3'];
    assert.equal((await request('alice',path+'/vote','POST',{optionId:no}))[1].myOptionId,no);
    assert.equal((await request('alice',path+'/vote','POST',{optionId:no}))[0],200);
    assert.equal((await request('alice',path+'/vote','POST',{optionId:yes}))[0],409);
    assert.equal((await request('bob',path))[1].myOptionId,null);
    assert.equal((await request('owner',path))[1].myOptionId,null);
    assert.equal((await request('bob',path+'/vote','POST',{optionId:yes}))[0],200);
    const [closeStatus,closed] = await request('owner',path+'/close','POST');
    assert.equal(closeStatus,200);
    assert.equal(closed.status,'CLOSED');
    assert.equal(closed.canClose,false);
    assert.equal(closed.canHandoff,true);
    assert.equal((await request('bob',path))[1].canHandoff,false);
    assert.equal(closed.publicationAt,null);
    assert.equal(closed.canPlanPublication,true);
    assert.equal((await request('bob',path+'/publication-plan','PUT',{publishAt}))[0],403);
    assert.deepEqual(await request('owner',path+'/publication-plan','PUT',{publishAt:'2266-02-30T00:00:00Z'}),[400,{code:'invalid_publication_date'}]);
    assert.deepEqual(await request('owner',path+'/publication-plan','PUT',{publishAt:'2000-01-01T00:00:00Z'}),[400,{code:'publication_date_in_past'}]);
    assert.equal((await request('owner',path+'/publication-plan','PUT',{publishAt}))[1].publicationAt,publishAt);
    assert.equal((await request('bob',path))[1].publicationAt,undefined);
    assert.equal((await request('bob',path+'/handoff'))[0],403);
    const [exportStatus,summary] = await request('owner',path+'/handoff');
    assert.equal(exportStatus,200);
    assert.equal(summary.participantCount,2);
    assert.equal(summary.responseCount,2);
    assert.deepEqual(summary.options.map(({count})=>count),[1,1]);
    assert.ok(!JSON.stringify(summary).includes('-subject'));
    assert.deepEqual(summary,Object.fromEntries(Object.entries(summary).filter(([key]) => ['id','title','question','options','participantCount','responseCount','closedAt'].includes(key))));
    const secondProcess = new Polls(file,()=>{throw Error('directory offline');});
    try {
      assert.equal(secondProcess.handoff(owner,created.id).closedAt,closed.closedAt);
      assert.equal(secondProcess.read(alice,created.id).myOptionId,no);
      assert.equal(secondProcess.read(owner,created.id).publicationAt,publishAt);
      assert.throws(()=>secondProcess.audience(owner,'test'),{code:'poll_audience_unavailable'});
    } finally { secondProcess.db.close(); }
    assert.equal((await request('owner',path+'/publication-plan','PUT',{publishAt:null}))[1].publicationAt,null);
  } finally {
    await new Promise(resolve=>app.close(resolve));
    db.db.close();
    rmSync(tmp,{recursive:true,force:true});
  }
});

test('one-person poll can close without any response',()=>{
  const owner = {tenant:'t',sub:'o',roles:['nextvote.view','nextvote.create','nextvote.update']};
  const voter = {tenant:'t',sub:'v',roles:['nextvote.view']};
  const db = new Polls(':memory:',()=>({tenant:'t',people:[{id:'voter',label:'Voter',subject:'v',allowedCreatorSubjects:['o']}],groups:[]}));
  try {
    const poll = db.create(owner,{title:'Test',question:'Agree?',options:['Yes','No'],audience:[{kind:'PERSON',id:'voter'}]});
    db.close(owner,poll.id);
    assert.throws(()=>db.vote(voter,poll.id,poll.options[0].id),{code:'poll_closed'});
    assert.equal(db.handoff(owner,poll.id).participantCount,1);
    assert.equal(db.handoff(owner,poll.id).responseCount,0);
  } finally { db.db.close(); }
});
