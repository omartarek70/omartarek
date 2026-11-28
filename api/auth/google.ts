import { randomBytes } from 'crypto';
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

async function verifyGoogle(credential: string): Promise<{ email: string; name: string } | 'unconfigured' | null> {
  const clientId = process.env.GOOGLE_CLIENT_ID || '';
  if (!clientId) return 'unconfigured';
  try {
    const resp = await fetch(`https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(credential)}`);
    if (!resp.ok) return null;
    const data: any = await resp.json();
    if (data.aud !== clientId) return null;
    if (!(data.email_verified === true || data.email_verified === 'true')) return null;
    if (!data.email) return null;
    return { email: String(data.email).toLowerCase(), name: String(data.name || data.email).trim() };
  } catch {
    return null;
  }
}

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  try {
    await ensureSchema();
    const body = await readBody(req);
    const credential = String(body.credential || '');
    const intent = String(body.intent || 'login');
    if (!credential) return json(res, 400, { error: 'Missing Google credential' });

    const g = await verifyGoogle(credential);
    if (g === 'unconfigured') return json(res, 503, { error: 'Google sign-in is not configured yet' });
    if (!g) return json(res, 401, { error: 'Google sign-in failed. Please try again.' });

    const q = sql();

    // Existing account anywhere on the platform: log them in.
    const found = await q`SELECT u.id, u.name, u.email, u.username, u.role, t.id AS tid, t.slug, t.name AS tname, t.plan
      FROM users u JOIN tenants t ON t.id = u.tenant_id WHERE lower(u.email) = ${g.email} LIMIT 1`;
    if (found.length > 0) {
      const row = found[0];
      const user = { id: row.id, name: row.name, email: row.email, username: row.username, role: row.role };
      const tenant = { id: row.tid, slug: row.slug, name: row.tname, plan: row.plan };
      const token = signToken({ uid: user.id, tid: tenant.id, role: user.role });
      return json(res, 200, { token, user, tenant });
    }

    const passwordHash = hashPassword(randomBytes(24).toString('hex'));

    if (intent === 'teacher') {
      const platformName = String(body.platformName || '').trim() || `${g.name} Physics`;
      const base = slugify(platformName) || slugify(g.email.split('@')[0]) || 'physics';
      let slug = base;
      let i = 2;
      while ((await q`SELECT id FROM tenants WHERE slug = ${slug}`).length > 0) slug = `${base}-${i++}`;
      const tenants = await q`INSERT INTO tenants (slug, name) VALUES (${slug}, ${platformName}) RETURNING id, slug, name, plan`;
      const tenant = tenants[0];
      try {
        const username = g.email.split('@')[0].replace(/[^a-zA-Z0-9_.-]/g, '').slice(0, 30) || `teacher${tenant.id}`;
        const users = await q`INSERT INTO users (tenant_id, name, email, username, password_hash, role)
          VALUES (${tenant.id}, ${g.name}, ${g.email}, ${username}, ${passwordHash}, 'teacher')
          RETURNING id, name, email, username, role`;
        const user = users[0];
        const token = signToken({ uid: user.id, tid: tenant.id, role: 'teacher' });
        return json(res, 200, { token, user, tenant });
      } catch (e: any) {
        await q`DELETE FROM tenants WHERE id = ${tenant.id}`;
        throw e;
      }
    }

    if (intent === 'student') {
      const slug = String(body.tenantSlug || '').trim().toLowerCase();
      if (!slug) return json(res, 400, { error: "Enter your teacher's code first" });
      const tenants = await q`SELECT id, slug, name, plan FROM tenants WHERE slug = ${slug}`;
      if (tenants.length === 0) return json(res, 404, { error: 'Platform not found. Check the code with your teacher.' });
      const tenant = tenants[0];
      const baseU = (g.email.split('@')[0].replace(/[^a-zA-Z0-9_.-]/g, '') || 'student').slice(0, 24);
      let username = baseU;
      let j = 2;
      while ((await q`SELECT id FROM users WHERE tenant_id = ${tenant.id} AND lower(username) = ${username.toLowerCase()}`).length > 0) username = `${baseU}${j++}`;
      const users = await q`INSERT INTO users (tenant_id, name, email, username, password_hash, role)
        VALUES (${tenant.id}, ${g.name}, ${g.email}, ${username}, ${passwordHash}, 'student')
        RETURNING id, name, email, username, role`;
      const user = users[0];
      const token = signToken({ uid: user.id, tid: tenant.id, role: 'student' });
      return json(res, 200, { token, user, tenant });
    }

    return json(res, 404, { error: 'No account found for this Google email. Tap Register to create one.' });
  } catch (e: any) {
    return json(res, 500, { error: 'Google sign-in failed', detail: String(e?.message || e) });
  }
}
