/* queue.js - token queue logic: ordering, call next, priority, walk-ins, wait estimate */
const Queue = {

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

};
