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

    if (!id || !password) return json(res, 400, { error: 'All fields are required' });

    const q = sql();
    let tenant: any = null;
    let users: any[] = [];
    if (slug) {
      const tenants = await q`SELECT id, slug, name, plan FROM tenants WHERE slug = ${slug}`;
      if (tenants.length === 0) return json(res, 404, { error: 'Platform not found. Check the link your teacher gave you.' });
      tenant = tenants[0];
      users = await q`SELECT id, name, email, username, password_hash, role FROM users
        WHERE tenant_id = ${tenant.id} AND (lower(email) = ${id} OR lower(username) = ${id})`;
    } else {
      const rows = await q`SELECT u.id, u.name, u.email, u.username, u.password_hash, u.role,
        t.id AS tid, t.slug AS tslug, t.name AS tname, t.plan
        FROM users u JOIN tenants t ON t.id = u.tenant_id
        WHERE lower(u.email) = ${id} OR lower(u.username) = ${id}
        ORDER BY (lower(u.email) = ${id}) DESC LIMIT 2`;
      if (rows.length === 0) return json(res, 401, { error: 'Wrong username/email or password' });
      const row = rows[0];
      tenant = { id: row.tid, slug: row.tslug, name: row.tname, plan: row.plan };
      users = [{ id: row.id, name: row.name, email: row.email, username: row.username, password_hash: row.password_hash, role: row.role }];
    }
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
