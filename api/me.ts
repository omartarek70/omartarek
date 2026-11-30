import { ensureSchema, json, readBody, sql } from './_lib/db.js';
import { authUser, hashPassword, verifyPassword } from './_lib/auth.js';

export default async function handler(req: any, res: any) {
  if (req.method === 'PATCH') {
    try {
      const auth = authUser(req);
      if (!auth) return json(res, 401, { error: 'Not signed in' });
      const body = await readBody(req);
      const current = String(body.currentPassword || '');
      const next = String(body.newPassword || '');
      if (next.length < 6) return json(res, 400, { error: 'New password must be at least 6 characters' });
      await ensureSchema();
      const q = sql();
      const rows = await q`SELECT id, password_hash FROM users WHERE id = ${auth.uid} AND tenant_id = ${auth.tid}`;
      if (rows.length === 0) return json(res, 401, { error: 'Account no longer exists' });
      if (!verifyPassword(current, rows[0].password_hash)) return json(res, 400, { error: 'Current password is wrong' });
      await q`UPDATE users SET password_hash = ${hashPassword(next)} WHERE id = ${auth.uid} AND tenant_id = ${auth.tid}`;
      return json(res, 200, { ok: true });
    } catch (e: any) {
      return json(res, 500, { error: 'Failed', detail: String(e?.message || e) });
    }
  }
  if (req.method === 'POST') {
    try {
      const auth = authUser(req);
      if (!auth) return json(res, 401, { error: 'Not signed in' });
      const body = await readBody(req);
      await ensureSchema();
      const q = sql();
      if (body.action === 'read-all') {
        await q`UPDATE notifications SET read_at = now()
          WHERE user_id = ${auth.uid} AND tenant_id = ${auth.tid} AND read_at IS NULL`;
        return json(res, 200, { ok: true, unread: 0 });
      }
      if (body.action === 'read') {
        const id = Number(body.id || 0);
        if (!id) return json(res, 400, { error: 'Missing id' });
        await q`UPDATE notifications SET read_at = now()
          WHERE id = ${id} AND user_id = ${auth.uid} AND tenant_id = ${auth.tid} AND read_at IS NULL`;
        const left = await q`SELECT count(*)::int AS n FROM notifications
          WHERE user_id = ${auth.uid} AND tenant_id = ${auth.tid} AND read_at IS NULL`;
        return json(res, 200, { ok: true, unread: left[0]?.n || 0 });
      }
      return json(res, 400, { error: 'Unknown action' });
    } catch (e: any) {
      return json(res, 500, { error: 'Failed', detail: String(e?.message || e) });
    }
  }
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed' });
  try {
    const auth = authUser(req);
    if (!auth) return json(res, 401, { error: 'Not signed in' });
    await ensureSchema();
    const q = sql();
    const users = await q`SELECT id, name, email, username, role, created_at FROM users WHERE id = ${auth.uid} AND tenant_id = ${auth.tid}`;
    if (users.length === 0) return json(res, 401, { error: 'Account no longer exists' });
    const tenants = await q`SELECT id, slug, name, plan FROM tenants WHERE id = ${auth.tid}`;
    const unread = await q`SELECT count(*)::int AS n FROM notifications
      WHERE user_id = ${auth.uid} AND tenant_id = ${auth.tid} AND read_at IS NULL`;
    const wantList = String(req.query?.notifications || '') === 'list';
    if (wantList) {
      const rows = await q`SELECT id, title, body, link, read_at, created_at FROM notifications
        WHERE user_id = ${auth.uid} AND tenant_id = ${auth.tid}
        ORDER BY created_at DESC LIMIT 50`;
      return json(res, 200, { notifications: rows, unread: unread[0]?.n || 0 });
    }
    return json(res, 200, { user: users[0], tenant: tenants[0] || null, unread: unread[0]?.n || 0 });
  } catch (e: any) {
    return json(res, 500, { error: 'Failed', detail: String(e?.message || e) });
  }
}
