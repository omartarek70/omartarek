import { ensureSchema, json, readBody, sql } from './_lib/db.js';
import { authUser, hashPassword } from './_lib/auth.js';

export default async function handler(req: any, res: any) {
  if (req.method === 'PATCH') {
    try {
      const auth = authUser(req);
      if (!auth || auth.role !== 'teacher') return json(res, 403, { error: 'Teachers only' });
      const body = await readBody(req);
      const id = Number(body.id || 0);
      const password = String(body.password || '');
      if (!id) return json(res, 400, { error: 'Missing student' });
      if (password.length < 6) return json(res, 400, { error: 'Password must be at least 6 characters' });
      await ensureSchema();
      const q = sql();
      const rows = await q`UPDATE users SET password_hash = ${hashPassword(password)}
        WHERE id = ${id} AND tenant_id = ${auth.tid} AND role = 'student'
        RETURNING id, name, username`;
      if (rows.length === 0) return json(res, 404, { error: 'Student not found' });
      return json(res, 200, { ok: true, student: rows[0] });
    } catch (e: any) {
      return json(res, 500, { error: 'Failed', detail: String(e?.message || e) });
    }
  }
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed' });
  try {
    const auth = authUser(req);
    if (!auth || auth.role !== 'teacher') return json(res, 403, { error: 'Teachers only' });
    await ensureSchema();
    const q = sql();
    const rows = await q`SELECT u.id, u.name, u.email, u.username, u.created_at,
        (SELECT count(*)::int FROM bookings b WHERE b.student_id = u.id) AS bookings
      FROM users u WHERE u.tenant_id = ${auth.tid} AND u.role = 'student'
      ORDER BY u.created_at DESC`;
    return json(res, 200, { students: rows });
  } catch (e: any) {
    return json(res, 500, { error: 'Failed', detail: String(e?.message || e) });
  }
}
