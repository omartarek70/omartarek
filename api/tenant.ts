import { ensureSchema, json, readBody, sql } from './_lib/db.js';
import { authUser } from './_lib/auth.js';

export default async function handler(req: any, res: any) {
  if (req.method === 'PATCH') {
    try {
      const auth = authUser(req);
      if (!auth || auth.role !== 'teacher') return json(res, 403, { error: 'Teachers only' });
      await ensureSchema();
      const body = await readBody(req);
      const email = String(body.email || '').trim().slice(0, 120);
      const phone = String(body.phone || '').trim().slice(0, 40);
      const address = String(body.address || '').trim().slice(0, 160);
      await sql()`UPDATE tenants SET contact_email = ${email}, contact_phone = ${phone}, contact_address = ${address} WHERE id = ${auth.tid}`;
      return json(res, 200, { ok: true, contact: { email, phone, address } });
    } catch (e: any) {
      return json(res, 500, { error: 'Failed', detail: String(e?.message || e) });
    }
  }
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed' });
  try {
    await ensureSchema();
    const slug = String(req.query?.slug || '').trim().toLowerCase();
    if (!slug) return json(res, 400, { error: 'Missing slug' });
    const q = sql();
    const tenants = await q`SELECT id, slug, name, plan, created_at, contact_email, contact_phone, contact_address FROM tenants WHERE slug = ${slug}`;
    if (tenants.length === 0) return json(res, 404, { error: 'Platform not found' });
    const tenant = tenants[0];
    const teachers = await q`SELECT name, email FROM users WHERE tenant_id = ${tenant.id} AND role = 'teacher' ORDER BY id LIMIT 1`;
    const stats = {
      students: (await q`SELECT count(*)::int AS c FROM users WHERE tenant_id = ${tenant.id} AND role = 'student'`)[0].c,
      lessons: (await q`SELECT count(*)::int AS c FROM lessons WHERE tenant_id = ${tenant.id}`)[0].c,
    };
    return json(res, 200, { tenant: {
      id: tenant.id, slug: tenant.slug, name: tenant.name, plan: tenant.plan, created_at: tenant.created_at,
      teacherName: teachers[0]?.name || '',
      contact: {
        email: tenant.contact_email || teachers[0]?.email || '',
        phone: tenant.contact_phone || '',
        address: tenant.contact_address || '',
      },
    }, stats });
  } catch (e: any) {
    return json(res, 500, { error: 'Failed', detail: String(e?.message || e) });
  }
}
