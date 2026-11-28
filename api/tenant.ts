import { ensureSchema, json, sql } from './_lib/db.js';

export default async function handler(req: any, res: any) {
  if (req.method !== 'GET') return json(res, 405, { error: 'Method not allowed' });
  try {
    await ensureSchema();
    const slug = String(req.query?.slug || '').trim().toLowerCase();
    if (!slug) return json(res, 400, { error: 'Missing slug' });
    const q = sql();
    const tenants = await q`SELECT id, slug, name, plan, created_at FROM tenants WHERE slug = ${slug}`;
    if (tenants.length === 0) return json(res, 404, { error: 'Platform not found' });
    const tenant = tenants[0];
    const teachers = await q`SELECT name FROM users WHERE tenant_id = ${tenant.id} AND role = 'teacher' ORDER BY id LIMIT 1`;
    const stats = {
      students: (await q`SELECT count(*)::int AS c FROM users WHERE tenant_id = ${tenant.id} AND role = 'student'`)[0].c,
      lessons: (await q`SELECT count(*)::int AS c FROM lessons WHERE tenant_id = ${tenant.id}`)[0].c,
    };
    return json(res, 200, { tenant: { ...tenant, teacherName: teachers[0]?.name || '' }, stats });
  } catch (e: any) {
    return json(res, 500, { error: 'Failed', detail: String(e?.message || e) });
  }
}
