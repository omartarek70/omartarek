import { ensureSchema, json, notify, readBody, sql } from './_lib/db.js';
import { authUser } from './_lib/auth.js';

const GRADES = ['first', 'second', 'third'];
const PAYMENTS = ['visa', 'vodafone', 'instapay'];
const STATUSES = ['pending', 'confirmed', 'completed', 'cancelled'];

export default async function handler(req: any, res: any) {
  try {
    const auth = authUser(req);
    if (!auth) return json(res, 401, { error: 'Not signed in' });
    await ensureSchema();
    const q = sql();

    if (req.method === 'GET') {
      if (auth.role === 'teacher') {
        const rows = await q`SELECT b.id, b.grade, b.subject, b.notes, b.payment_method, b.status, b.created_at,
            u.name AS student_name, u.email AS student_email
          FROM bookings b JOIN users u ON u.id = b.student_id
          WHERE b.tenant_id = ${auth.tid}
          ORDER BY b.created_at DESC`;
        return json(res, 200, { bookings: rows });
      }
      const rows = await q`SELECT id, grade, subject, notes, payment_method, status, created_at
        FROM bookings WHERE tenant_id = ${auth.tid} AND student_id = ${auth.uid}
        ORDER BY created_at DESC`;
      return json(res, 200, { bookings: rows });
    }

    if (req.method === 'POST') {
      if (auth.role !== 'student') return json(res, 403, { error: 'Students only' });
      const body = await readBody(req);
      const grade = String(body.grade || '');
      const subject = String(body.subject || '').trim();
      const notes = String(body.notes || '').trim();
      const paymentMethod = String(body.paymentMethod || '').trim();
      if (!GRADES.includes(grade)) return json(res, 400, { error: 'Invalid grade' });
      if (!subject) return json(res, 400, { error: 'Subject is required' });
      if (!PAYMENTS.includes(paymentMethod)) return json(res, 400, { error: 'Choose a payment method (Visa, Vodafone Cash or Instapay)' });
      const dup = await q`SELECT id FROM bookings
        WHERE tenant_id = ${auth.tid} AND student_id = ${auth.uid} AND grade = ${grade}
          AND status = 'pending' AND lower(subject) = ${subject.toLowerCase()}
        LIMIT 1`;
      if (dup.length > 0) return json(res, 409, { error: 'You already have a pending booking for this subject. Wait for your teacher to confirm it.' });
      const rows = await q`INSERT INTO bookings (tenant_id, student_id, grade, subject, notes, payment_method)
        VALUES (${auth.tid}, ${auth.uid}, ${grade}, ${subject}, ${notes}, ${paymentMethod})
        RETURNING id, grade, subject, notes, payment_method, status, created_at`;
      const teachers = await q`SELECT id FROM users WHERE tenant_id = ${auth.tid} AND role = 'teacher'`;
      for (const t of teachers) {
        await notify(q, auth.tid, t.id, 'New booking request',
          `${subject} (${grade} secondary) - ${paymentMethod}`, '/dashboard/bookings');
      }
      return json(res, 200, { booking: rows[0] });
    }

    if (req.method === 'PATCH') {
      const body = await readBody(req);
      const id = Number(body.id || 0);
      const status = String(body.status || '');
      if (!id || !STATUSES.includes(status)) return json(res, 400, { error: 'Invalid request' });
      if (auth.role === 'teacher') {
        const rows = await q`UPDATE bookings SET status = ${status}
          WHERE id = ${id} AND tenant_id = ${auth.tid} RETURNING id, status, student_id, subject, grade`;
        if (rows.length === 0) return json(res, 404, { error: 'Booking not found' });
        const b: any = rows[0];
        const label: any = {
          confirmed: 'Your booking is confirmed',
          completed: 'Your lesson is marked completed',
          cancelled: 'Your booking was cancelled',
          pending: 'Your booking is pending again',
        };
        if (label[status] && b.student_id) {
          const bookPage = b.grade === 'second' ? '/sbook' : b.grade === 'third' ? '/tbook' : '/fbook';
          await notify(q, auth.tid, b.student_id, label[status],
            `${b.subject || 'Booking'} (${b.grade} secondary)`, bookPage);
        }
        return json(res, 200, { booking: rows[0] });
      }
      // students may only cancel their own pending booking
      if (status !== 'cancelled') return json(res, 403, { error: 'Students can only cancel a booking' });
      const rows = await q`UPDATE bookings SET status = 'cancelled'
        WHERE id = ${id} AND tenant_id = ${auth.tid} AND student_id = ${auth.uid} AND status = 'pending'
        RETURNING id, status`;
      if (rows.length === 0) return json(res, 404, { error: 'Booking not found or already handled' });
      return json(res, 200, { booking: rows[0] });
    }

    return json(res, 405, { error: 'Method not allowed' });
  } catch (e: any) {
    return json(res, 500, { error: 'Failed', detail: String(e?.message || e) });
  }
}
