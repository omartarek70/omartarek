import { ensureSchema, json, notify, readBody, sql } from './_lib/db.js';
import { authUser } from './_lib/auth.js';

export default async function handler(req: any, res: any) {
  try {
    await ensureSchema();
    const q = sql();

    if (req.method === 'GET') {
      const auth = authUser(req);
      if (!auth || auth.role !== 'teacher') return json(res, 403, { error: 'Teachers only' });
      const rows = await q`SELECT id, name, email, body, created_at FROM messages
        WHERE tenant_id = ${auth.tid} ORDER BY created_at DESC`;
      return json(res, 200, { messages: rows });
    }

    if (req.method === 'POST') {
      const body = await readBody(req);
      const slug = String(body.tenantSlug || '').trim().toLowerCase();
      const name = String(body.name || '').trim();
      const email = String(body.email || '').trim();
      const message = String(body.message || '').trim();
      if (!slug || !name || !email || !message) return json(res, 400, { error: 'All fields are required' });
      const tenants = await q`SELECT id FROM tenants WHERE slug = ${slug}`;
      if (tenants.length === 0) return json(res, 404, { error: 'Platform not found' });
      await q`INSERT INTO messages (tenant_id, name, email, body) VALUES (${tenants[0].id}, ${name}, ${email}, ${message})`;
      const teachers = await q`SELECT id FROM users WHERE tenant_id = ${tenants[0].id} AND role = 'teacher'`;
      for (const t of teachers) {
        await notify(q, tenants[0].id, t.id, 'New message from ' + name, message.slice(0, 120), '/dashboard/messages');
      }
      return json(res, 200, { ok: true });
    }

    return json(res, 405, { error: 'Method not allowed' });
  } catch (e: any) {
    return json(res, 500, { error: 'Failed', detail: String(e?.message || e) });
  }
}
