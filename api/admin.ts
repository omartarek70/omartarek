import type { VercelRequest, VercelResponse } from '@vercel/node';
import { ensureSchema, json, readBody, sql } from './_lib/db.js';

// Maintenance endpoint, guarded by the ADMIN_SECRET env var.
// Actions:
//   { action: 'reset-demo', slug: 'demo-physics' }  -> remove the synthetic demo tenant
//   { action: 'delete-tenant', slug, confirm: slug } -> remove any tenant and all its data
//   { action: 'list-tenants' }                       -> tenants with row counts, for verification
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  const secret = process.env.ADMIN_SECRET || '';
  const given = String(req.headers['x-admin-secret'] || '');
  if (!secret || given !== secret) return json(res, 403, { error: 'Forbidden' });

  const body = await readBody(req);
  await ensureSchema();
  const q = sql();

  if (body.action === 'list-tenants') {
    const rows = await q`SELECT t.slug, t.name, t.created_at,
        (SELECT count(*) FROM users u WHERE u.tenant_id = t.id) AS users,
        (SELECT count(*) FROM lessons l WHERE l.tenant_id = t.id) AS lessons,
        (SELECT count(*) FROM bookings b WHERE b.tenant_id = t.id) AS bookings
      FROM tenants t ORDER BY t.id`;
    return json(res, 200, { ok: true, tenants: rows });
  }

  const slug = String(body.slug || '').trim().toLowerCase();
  if (!slug) return json(res, 400, { error: 'slug is required' });

  if (body.action === 'reset-demo') {
    if (slug !== 'demo-physics') return json(res, 400, { error: 'Only the demo tenant can be reset' });
  } else if (body.action === 'delete-tenant') {
    if (String(body.confirm || '').trim().toLowerCase() !== slug) {
      return json(res, 400, { error: 'confirm must repeat the slug' });
    }
  } else {
    return json(res, 400, { error: 'Unknown action' });
  }

  const rows = await q`DELETE FROM tenants WHERE slug = ${slug} RETURNING id`;
  return json(res, 200, { ok: true, slug, removed: rows.length });
}
