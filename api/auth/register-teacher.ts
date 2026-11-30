import { ensureSchema, json, readBody, sql } from '../_lib/db.js';
import { hashPassword, signToken } from '../_lib/auth.js';

function slugify(s: string): string {
  return (s || '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48);
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  try {
    await ensureSchema();
    const body = await readBody(req);
    const name = String(body.name || '').trim();
    const email = String(body.email || '').trim().toLowerCase();
    const username = String(body.username || '').trim();
    const password = String(body.password || '');
    const platformName = String(body.platformName || '').trim();
    const phone = String(body.phone || '').trim().slice(0, 40);
    const address = String(body.address || '').trim().slice(0, 160);
    let slug = slugify(body.slug || platformName);

    if (!name || !email || !username || !password || !platformName) {
      return json(res, 400, { error: 'All fields are required' });
    }
    if (!slug) return json(res, 400, { error: 'Platform name must contain letters or numbers' });
    if (password.length < 6) return json(res, 400, { error: 'Password must be at least 6 characters' });
    if (!/^\S+@\S+\.\S+$/.test(email)) return json(res, 400, { error: 'Invalid email address' });

    const q = sql();

    // make slug unique
    const base = slug;
    let i = 2;
    while ((await q`SELECT id FROM tenants WHERE slug = ${slug}`).length > 0) {
      slug = `${base}-${i++}`;
    }

    const tenants = await q`INSERT INTO tenants (slug, name, contact_email, contact_phone, contact_address) VALUES (${slug}, ${platformName}, ${email}, ${phone}, ${address}) RETURNING id, slug, name, plan`;
    const tenant = tenants[0];
    try {
      const users = await q`INSERT INTO users (tenant_id, name, email, username, password_hash, role)
        VALUES (${tenant.id}, ${name}, ${email}, ${username}, ${hashPassword(password)}, 'teacher')
        RETURNING id, name, email, username, role`;
      const user = users[0];
      const token = signToken({ uid: user.id, tid: tenant.id, role: 'teacher' });
      return json(res, 200, { token, user, tenant });
    } catch (e: any) {
      await q`DELETE FROM tenants WHERE id = ${tenant.id}`;
      if (String(e?.message || '').includes('unique')) {
        return json(res, 409, { error: 'Email or username is already registered' });
      }
      throw e;
    }
  } catch (e: any) {
    return json(res, 500, { error: 'Registration failed', detail: String(e?.message || e) });
  }
}
