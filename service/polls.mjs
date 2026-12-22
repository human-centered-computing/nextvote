import { randomUUID } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { Fault } from './attachments.mjs';

const check = (valid, status, code) => { if (!valid) throw new Fault(status, code); };
const idValid = value => typeof value === 'string' && /^[A-Za-z0-9_.:@-]{1,160}$/.test(value);
const roles = (user, ...required) => check(required.every(role => user.roles.includes('nextvote.' + role)), 403, 'permission_denied');
const clean = (value, max) => {
  const text = typeof value === 'string' ? value.trim().normalize('NFC') : '';
  check(text.length > 0 && text.length <= max && !/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(text), 400, 'invalid_poll');
  return text;
};
const cleanPollText = (value,max) => {
  const text = clean(value,max);
  check(!/<[!?/a-z]/i.test(text),400,'invalid_poll');
  return text;
};
const folded = value => value.normalize('NFC').toLocaleLowerCase('tr');
const directoryFault = () => new Fault(503, 'poll_audience_unavailable');

export class Polls {
  constructor(file, directory, clock = Date.now) {
    this.db = new DatabaseSync(file);
    this.directory = directory;
    this.clock = clock;
    this.db.exec(`
      PRAGMA journal_mode=WAL;
      PRAGMA busy_timeout=5000;
      PRAGMA foreign_keys=ON;
      CREATE TABLE IF NOT EXISTS polls(
        id TEXT PRIMARY KEY, tenant TEXT NOT NULL, owner TEXT NOT NULL,
        title TEXT NOT NULL, question TEXT NOT NULL, created_at TEXT NOT NULL, closed_at TEXT
      );
      CREATE INDEX IF NOT EXISTS polls_owner ON polls(tenant,owner);
      CREATE TABLE IF NOT EXISTS poll_publication_plans(
        poll_id TEXT PRIMARY KEY REFERENCES polls(id), publish_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS poll_creation_keys(
        tenant TEXT NOT NULL, owner TEXT NOT NULL, request_key TEXT NOT NULL,
        request_payload TEXT NOT NULL, poll_id TEXT NOT NULL REFERENCES polls(id),
        PRIMARY KEY(tenant,owner,request_key)
      );
      CREATE TABLE IF NOT EXISTS poll_options(
        poll_id TEXT NOT NULL REFERENCES polls(id), id TEXT NOT NULL, label TEXT NOT NULL,
        position INTEGER NOT NULL, PRIMARY KEY(poll_id,id)
      );
      CREATE TABLE IF NOT EXISTS poll_participants(
        poll_id TEXT NOT NULL REFERENCES polls(id), subject TEXT NOT NULL, PRIMARY KEY(poll_id,subject)
      );
      CREATE INDEX IF NOT EXISTS poll_participants_subject ON poll_participants(subject,poll_id);
      CREATE TABLE IF NOT EXISTS poll_ballots(
        poll_id TEXT NOT NULL, subject TEXT NOT NULL, option_id TEXT NOT NULL,
        PRIMARY KEY(poll_id,subject),
        FOREIGN KEY(poll_id,subject) REFERENCES poll_participants(poll_id,subject),
        FOREIGN KEY(poll_id,option_id) REFERENCES poll_options(poll_id,id)
      );
    `);
  }

  transaction(body) {
    this.db.exec('BEGIN IMMEDIATE');
    try {
      const result = body();
      this.db.exec('COMMIT');
      return result;
    } catch (error) {
      this.db.exec('ROLLBACK');
      throw error;
    }
  }

  choices(user) {
    roles(user, 'view', 'create');
    try {
      const data = this.directory();
      if (data?.tenant !== user.tenant || !Array.isArray(data.people) || !Array.isArray(data.groups) ||
          data.people.length > 10000 || data.groups.length > 10000) throw directoryFault();
      const known = new Map();
      const choices = new Map();
      const reviewed = (item, kind) => {
        const key = kind + ':' + item.id;
        if (!idValid(item.id) || choices.has(key) ||
            !Array.isArray(item.allowedCreatorSubjects) ||
            !item.allowedCreatorSubjects.every(idValid)) throw directoryFault();
        const label = clean(item.label, 160);
        choices.set(key, {kind, id:item.id, label, allowed:item.allowedCreatorSubjects.includes(user.sub)});
        return choices.get(key);
      };
      for (const item of data.people) {
        if (!idValid(item.subject) || known.has(item.id)) throw directoryFault();
        reviewed(item,'PERSON').subjects = [item.subject];
        known.set(item.id, item.subject);
      }
      for (const item of data.groups) {
        if (!Array.isArray(item.personIds) || item.personIds.length > 5000 ||
            !item.personIds.every(id => known.has(id))) throw directoryFault();
        reviewed(item,'GROUP').subjects = item.personIds.map(id => known.get(id));
      }
      return new Map([...choices].filter(([,item]) => item.allowed && item.subjects.length));
    } catch {
      throw directoryFault();
    }
  }

  audience(user, query) {
    roles(user, 'view', 'create');
    const normalized = typeof query === 'string' ? folded(query.trim()) : '';
    if (normalized.length < 2 || normalized.length > 80 || (normalized.match(/[\p{L}\p{N}]/gu)?.length ?? 0) < 2) return [];
    return [...this.choices(user).values()]
      .filter(item => folded(item.label).includes(normalized))
      .sort((a,b) => a.label.localeCompare(b.label,'tr'))
      .slice(0,20).map(({kind,id,label}) => ({kind,id,label}));
  }

  create(user, input, requestKey) {
    roles(user, 'view', 'create');
    const title = cleanPollText(input?.title,160), question = cleanPollText(input?.question,2000);
    check(Array.isArray(input?.options) && input.options.length >= 2 && input.options.length <= 20 &&
          Array.isArray(input?.audience) && input.audience.length >= 1 && input.audience.length <= 100, 400,'invalid_poll');
    const options = input.options.map(option => cleanPollText(option,160));
    check(new Set(options.map(folded)).size === options.length, 400,'duplicate_poll_options');
    check(requestKey === undefined || idValid(requestKey),400,'invalid_request_key');
    const selected = [...new Set(input.audience.map(selection => {
      check(['PERSON','GROUP'].includes(selection?.kind) && idValid(selection.id),400,'invalid_poll');
      return selection.kind + ':' + selection.id;
    }))].sort();
    const payload = requestKey === undefined ? null : JSON.stringify({title,question,options,selected});
    const id = this.transaction(() => {
      if (payload !== null) {
        const saved = this.db.prepare('SELECT poll_id,request_payload FROM poll_creation_keys WHERE tenant=? AND owner=? AND request_key=?')
          .get(user.tenant,user.sub,requestKey);
        if (saved) {
          check(saved.request_payload===payload,409,'request_conflict');
          return saved.poll_id;
        }
      }
      const directory = this.choices(user);
      const participants = new Set();
      for (const selection of selected) {
        const entry = directory.get(selection);
        check(entry,400,'poll_audience_selection_invalid');
        for (const subject of entry.subjects) participants.add(subject);
        check(participants.size <= 5000,400,'poll_audience_limit');
      }
      const id = randomUUID();
      this.db.prepare('INSERT INTO polls(id,tenant,owner,title,question,created_at) VALUES(?,?,?,?,?,?)')
        .run(id,user.tenant,user.sub,title,question,new Date(this.clock()).toISOString());
      const addOption = this.db.prepare('INSERT INTO poll_options VALUES(?,?,?,?)');
      options.forEach((label,i) => addOption.run(id,randomUUID(),label,i));
      const addParticipant = this.db.prepare('INSERT INTO poll_participants VALUES(?,?)');
      participants.forEach(subject => addParticipant.run(id,subject));
      if (payload !== null) this.db.prepare('INSERT INTO poll_creation_keys VALUES(?,?,?,?,?)')
        .run(user.tenant,user.sub,requestKey,payload,id);
      return id;
    });
    return this.read(user,id);
  }

  access(user,id) {
    roles(user,'view');
    const row = this.db.prepare(`
      SELECT p.*, v.subject IS NOT NULL AS participant, b.option_id AS my_option
      FROM polls p LEFT JOIN poll_participants v ON p.id=v.poll_id AND v.subject=?
      LEFT JOIN poll_ballots b ON v.poll_id=b.poll_id AND v.subject=b.subject
      WHERE p.id=? AND p.tenant=? AND (p.owner=? OR v.subject IS NOT NULL)
    `).get(user.sub,id,user.tenant,user.sub);
    check(row,404,'poll_not_found');
    return row;
  }

  options(id) {
    return this.db.prepare('SELECT id,label FROM poll_options WHERE poll_id=? ORDER BY position').all(id);
  }

  dto(user,row) {
    const open = row.closed_at === null;
    const owner = row.owner===user.sub;
    return {
      id:row.id, title:row.title, question:row.question, options:this.options(row.id),
      status:open?'OPEN':'CLOSED', createdAt:row.created_at, closedAt:row.closed_at,
      canVote:open && !!row.participant && !row.my_option,
      canClose:open && row.owner===user.sub && user.roles.includes('nextvote.update'),
      canHandoff:!open && owner,
      canPlanPublication:!open && owner && user.roles.includes('nextvote.update'),
      ...(!open && owner ? {publicationAt:this.db.prepare('SELECT publish_at FROM poll_publication_plans WHERE poll_id=?').get(row.id)?.publish_at ?? null} : {}),
      myOptionId:row.my_option
    };
  }

  read(user,id) { return this.dto(user,this.access(user,id)); }

  list(user) {
    roles(user,'view');
    return this.db.prepare(`SELECT p.id FROM polls p
      WHERE p.tenant=? AND (p.owner=? OR EXISTS (
        SELECT 1 FROM poll_participants v WHERE v.poll_id=p.id AND v.subject=?
      )) ORDER BY p.created_at DESC,p.id LIMIT 100`).all(user.tenant,user.sub,user.sub)
      .map(({id}) => this.read(user,id));
  }

  vote(user,id,optionId) {
    check(idValid(optionId),400,'invalid_poll_option');
    this.transaction(() => {
      const row = this.access(user,id);
      check(row.participant,403,'permission_denied');
      if (row.my_option) {
        check(row.my_option===optionId,409,'poll_vote_exists');
        return;
      }
      check(!row.closed_at,409,'poll_closed');
      check(this.db.prepare('SELECT 1 FROM poll_options WHERE poll_id=? AND id=?').get(id,optionId),400,'invalid_poll_option');
      this.db.prepare('INSERT INTO poll_ballots VALUES(?,?,?)').run(id,user.sub,optionId);
    });
    return this.read(user,id);
  }

  close(user,id) {
    roles(user,'view','update');
    this.transaction(() => {
      const row = this.access(user,id);
      check(row.owner===user.sub,403,'permission_denied');
      if (!row.closed_at) this.db.prepare('UPDATE polls SET closed_at=? WHERE id=?')
        .run(new Date(this.clock()).toISOString(),id);
    });
    return this.read(user,id);
  }

  planPublication(user,id,publishAt) {
    roles(user,'view','update');
    this.transaction(() => {
      const row = this.access(user,id);
      check(row.owner===user.sub,403,'permission_denied');
      check(row.closed_at,409,'poll_open');
      if (publishAt===null) {
        this.db.prepare('DELETE FROM poll_publication_plans WHERE poll_id=?').run(id);
        return;
      }
      check(typeof publishAt==='string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{3})?Z$/.test(publishAt),
        400,'invalid_publication_date');
      const date = new Date(publishAt);
      check(Number.isFinite(date.getTime()) && date.toISOString()===(publishAt.length===20?publishAt.replace('Z','.000Z'):publishAt),
        400,'invalid_publication_date');
      check(date.getTime()>this.clock(),400,'publication_date_in_past');
      this.db.prepare(`INSERT INTO poll_publication_plans VALUES(?,?)
        ON CONFLICT(poll_id) DO UPDATE SET publish_at=excluded.publish_at`).run(id,date.toISOString());
    });
    return this.read(user,id);
  }

  handoff(user,id) {
    const row = this.access(user,id);
    check(row.owner===user.sub,403,'permission_denied');
    check(row.closed_at,409,'poll_open');
    const options = this.db.prepare(`SELECT o.id,o.label,COUNT(b.option_id) AS count
      FROM poll_options o LEFT JOIN poll_ballots b ON o.poll_id=b.poll_id AND o.id=b.option_id
      WHERE o.poll_id=? GROUP BY o.id ORDER BY o.position`).all(id);
    return {id, title:row.title, question:row.question, options,
      participantCount:this.db.prepare('SELECT COUNT(*) AS n FROM poll_participants WHERE poll_id=?').get(id).n,
      responseCount:options.reduce((sum,option)=>sum+option.count,0), closedAt:row.closed_at};
  }
}
