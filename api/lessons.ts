import { ensureSchema, json, notify, readBody, sql } from './_lib/db.js';
import { authUser } from './_lib/auth.js';
import { del } from '@vercel/blob';

const GRADES = ['first', 'second', 'third'];
const KINDS = ['video', 'questions', 'notes', 'exams', 'evaluation', 'assignments'];

export default async function handler(req: any, res: any) {
  try {
    const auth = authUser(req);
    if (!auth) return json(res, 401, { error: 'Not signed in' });
    await ensureSchema();
    const q = sql();

    if (req.method === 'GET') {
      const grade = String(req.query?.grade || '');
      const kind = String(req.query?.kind || '');
      let rows;
      if (GRADES.includes(grade) && KINDS.includes(kind)) {
        rows = await q`SELECT id, grade, kind, title, description, url, created_at FROM lessons
          WHERE tenant_id = ${auth.tid} AND grade = ${grade} AND kind = ${kind} ORDER BY created_at DESC`;
      } else if (GRADES.includes(grade)) {
        rows = await q`SELECT id, grade, kind, title, description, url, created_at FROM lessons
          WHERE tenant_id = ${auth.tid} AND grade = ${grade} ORDER BY created_at DESC`;
      } else {
        rows = await q`SELECT id, grade, kind, title, description, url, created_at FROM lessons
          WHERE tenant_id = ${auth.tid} ORDER BY created_at DESC`;
      }
      return json(res, 200, { lessons: rows });
    }

    if (req.method === 'POST') {
      if (auth.role !== 'teacher') return json(res, 403, { error: 'Teachers only' });
      const body = await readBody(req);
      const grade = String(body.grade || '');
      const kind = String(body.kind || '');
      const title = String(body.title || '').trim();
      const description = String(body.description || '').trim();
      const url = String(body.url || '').trim();
      if (!GRADES.includes(grade)) return json(res, 400, { error: 'Invalid grade' });
      if (!KINDS.includes(kind)) return json(res, 400, { error: 'Invalid lesson type' });
      if (!title) return json(res, 400, { error: 'Title is required' });
      const rows = await q`INSERT INTO lessons (tenant_id, grade, kind, title, description, url)
        VALUES (${auth.tid}, ${grade}, ${kind}, ${title}, ${description}, ${url})
        RETURNING id, grade, kind, title, description, url, created_at`;
      const kindLabel: any = { video: 'video lesson', questions: 'questions', notes: 'notes', exams: 'exam' };
      const students = await q`SELECT id FROM users WHERE tenant_id = ${auth.tid} AND role = 'student'`;
      for (const st of students) {
        await notify(q, auth.tid, st.id, 'New ' + (kindLabel[kind] || 'lesson') + ' added',
          `${title} - ${grade} secondary`, `/year/${grade}/${kind}`);
      }
      return json(res, 200, { lesson: rows[0] });
    }

    if (req.method === 'DELETE') {
      if (auth.role !== 'teacher') return json(res, 403, { error: 'Teachers only' });
      const id = Number(req.query?.id || 0);
      if (!id) return json(res, 400, { error: 'Missing id' });
      const rows = await q`DELETE FROM lessons WHERE id = ${id} AND tenant_id = ${auth.tid} RETURNING url`;
      const url = rows[0]?.url || '';
      if (url.includes('.blob.vercel-storage.com')) {
        try { await del(url); } catch { /* blob already gone */ }
      }
      return json(res, 200, { ok: true });
    }

    return json(res, 405, { error: 'Method not allowed' });
  } catch (e: any) {
    return json(res, 500, { error: 'Failed', detail: String(e?.message || e) });
  }
}
