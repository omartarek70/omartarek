import type { VercelRequest, VercelResponse } from '@vercel/node';
import { ensureSchema, json, readBody, sql } from './_lib/db.js';

// One-off maintenance endpoint, guarded by the ADMIN_SECRET env var.
// Used to reset/remove the synthetic demo tenant after the owner finishes trying the site.
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== 'POST') return json(res, 405, { error: 'Method not allowed' });
  const secret = process.env.ADMIN_SECRET || '';
  const given = String(req.headers['x-admin-secret'] || '');
  if (!secret || given !== secret) return json(res, 403, { error: 'Forbidden' });

  const body = await readBody(req);
  if (body.action !== 'reset-demo') return json(res, 400, { error: 'Unknown action' });
  const slug = String(body.slug || '').trim().toLowerCase();
  if (slug !== 'demo-physics') return json(res, 400, { error: 'Only the demo tenant can be reset' });

  await ensureSchema();
  const q = sql();
  const rows = await q`DELETE FROM tenants WHERE slug = ${slug} RETURNING id`;
  return json(res, 200, { ok: true, removed: rows.length });
}
