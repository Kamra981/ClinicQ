/* queue.js - token queue logic: ordering, call next, priority, walk-ins, wait estimate */
const Queue = {
  nextTokenNo(doctorId, date) {
    return Store.get('appointments').filter(a => a.doctorId === doctorId && a.date === date)
      .reduce((max, a) => Math.max(max, a.tokenNo), 0) + 1;
  },
  forDay(doctorId, date = Store.today()) {
    return Store.get('appointments').filter(a => a.doctorId === doctorId && a.date === date);
  },
  // Live queue: patient in consultation first, then priority tokens, then by order number
  order(doctorId, date = Store.today()) {
    return Queue.forDay(doctorId, date)
      .filter(a => a.status === 'In Consultation' || a.status === 'Waiting')
      .sort((a, b) => ((b.status === 'In Consultation') - (a.status === 'In Consultation')) ||
        (b.priority - a.priority) || (a.order - b.order));
  },
  // Everything still open today (queue + booked patients who have not arrived)
  pending(doctorId) {
    const booked = Queue.forDay(doctorId).filter(a => a.status === 'Booked').sort((x, y) => x.time.localeCompare(y.time));
    return Queue.order(doctorId).concat(booked);
  },
  checkIn(id) {
    const a = Store.get('appointments').find(x => x.id === id);
    if (!a || a.status !== 'Booked') return { ok: false, error: 'Only booked appointments can be checked in' };
    Store.update('appointments', id, { status: 'Waiting', checkedInAt: Date.now() });
    return { ok: true };
  },
  callNext(doctorId) {
    const q = Queue.order(doctorId);
    if (q.some(a => a.status === 'In Consultation')) return { ok: false, error: 'Complete the current patient first' };
    if (!q.length) return { ok: false, error: 'Queue is empty' };
    Store.update('appointments', q[0].id, { status: 'In Consultation', calledAt: Date.now() });
    return { ok: true, appt: q[0] };
  },
  finish(id, status) {
    const a = Store.get('appointments').find(x => x.id === id);
    if (!a) return { ok: false, error: 'Token not found' };
    if (!['Booked', 'Waiting', 'In Consultation'].includes(a.status)) return { ok: false, error: 'Token is already closed' };
    if (status === 'Completed' && a.status !== 'In Consultation') return { ok: false, error: 'Only a patient in consultation can be completed' };
    Store.update('appointments', id, { status, completedAt: Date.now() });
    return { ok: true };
  },
  // Skip: token stays Waiting but moves to the back of the line
  skip(id) {
    const a = Store.get('appointments').find(x => x.id === id);
    if (!a || a.status !== 'Waiting') return { ok: false, error: 'Only waiting patients can be skipped' };
    const last = Queue.order(a.doctorId, a.date).reduce((m, x) => Math.max(m, x.order), 0);
    Store.update('appointments', id, { order: last + 1, skipped: true });
    return { ok: true };
  },
  setPriority(id, reason, on) {
    if (on && !reason.trim()) return { ok: false, error: 'A reason is required for priority' };
    const a = Store.get('appointments').find(x => x.id === id);
    if (!a || !['Booked', 'Waiting'].includes(a.status)) return { ok: false, error: 'Priority can only be set on open tokens' };
    Store.update('appointments', id, { priority: !!on, reason: on ? reason.trim() : '' });
    return { ok: true };
  },

};
