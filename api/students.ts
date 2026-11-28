import { ensureSchema, json, sql } from './_lib/db.js';
import { authUser } from './_lib/auth.js';

export default async function handler(req: any, res: any) {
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
