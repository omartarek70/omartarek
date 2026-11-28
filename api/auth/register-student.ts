import { ensureSchema, json, readBody, sql } from '../_lib/db.js';
import { hashPassword, signToken } from '../_lib/auth.js';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  try {
    await ensureSchema();
    const body = await readBody(req);
    const slug = String(body.tenantSlug || '').trim().toLowerCase();
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const username = String(body.username || '').trim();
    const password = String(body.password || '');

    if (!slug || !name || !email || !username || !password) {
      return json(res, 400, { error: 'All fields are required' });
    }
    if (password.length < 6) return json(res, 400, { error: 'Password must be at least 6 characters' });
    if (!/^\S+@\S+\.\S+$/.test(email)) return json(res, 400, { error: 'Invalid email address' });

    const q = sql();
    const tenants = await q`SELECT id, slug, name, plan FROM tenants WHERE slug = ${slug}`;
    if (tenants.length === 0) return json(res, 404, { error: 'Platform not found. Check the link your teacher gave you.' });
    const tenant = tenants[0];

    try {
      const users = await q`INSERT INTO users (tenant_id, name, email, username, password_hash, role)
        VALUES (${tenant.id}, ${name}, ${email}, ${username}, ${hashPassword(password)}, 'student')
        RETURNING id, name, email, username, role`;
      const user = users[0];
      const token = signToken({ uid: user.id, tid: tenant.id, role: 'student' });
      return json(res, 200, { token, user, tenant });
    } catch (e: any) {
      if (String(e?.message || '').includes('unique')) {
        return json(res, 409, { error: 'Email or username is already registered on this platform' });
      }
      throw e;
    }
  } catch (e: any) {
    return json(res, 500, { error: 'Registration failed', detail: String(e?.message || e) });
  }
}
