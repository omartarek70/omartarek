import { ensureSchema, json, readBody, sql } from '../_lib/db.js';
import { verifyPassword, signToken } from '../_lib/auth.js';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  try {
    await ensureSchema();
    const body = await readBody(req);
    const slug = String(body.tenantSlug || '').trim().toLowerCase();
    const id = String(body.identifier || '').trim().toLowerCase();
    const password = String(body.password || '');

    if (!slug || !id || !password) return json(res, 400, { error: 'All fields are required' });

    const q = sql();
    const tenants = await q`SELECT id, slug, name, plan FROM tenants WHERE slug = ${slug}`;
    if (tenants.length === 0) return json(res, 404, { error: 'Platform not found. Check the link your teacher gave you.' });
    const tenant = tenants[0];

    const users = await q`SELECT id, name, email, username, password_hash, role FROM users
      WHERE tenant_id = ${tenant.id} AND (lower(email) = ${id} OR lower(username) = ${id})`;
    if (users.length === 0 || !verifyPassword(password, users[0].password_hash)) {
      return json(res, 401, { error: 'Wrong username/email or password' });
    }
    const user = users[0];
    delete user.password_hash;
    const token = signToken({ uid: user.id, tid: tenant.id, role: user.role });
    return json(res, 200, { token, user, tenant });
  } catch (e: any) {
    return json(res, 500, { error: 'Login failed', detail: String(e?.message || e) });
  }
}
