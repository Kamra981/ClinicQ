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
  // A priority token loses its priority boost once the doctor skips it (so Skip really moves it back)
  order(doctorId, date = Store.today()) {
    const boost = a => (a.priority && !a.skipped ? 1 : 0);
    return Queue.forDay(doctorId, date)
      .filter(a => a.status === 'In Consultation' || a.status === 'Waiting')
      .sort((a, b) => ((b.status === 'In Consultation') - (a.status === 'In Consultation')) ||
                      (boost(b) - boost(a)) || (a.order - b.order));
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
    Store.update('appointments', id, { priority: !!on, reason: on ? reason.trim() : '', skipped: false });
    return { ok: true };
  },
  addWalkIn(doctorId, name, phone, priority, reason) {
    if (!name.trim() || !phone.trim()) return { ok: false, error: 'Name and phone are required' };
    if (!Auth.validatePhone(phone.trim())) return { ok: false, error: 'Phone must be 11 digits like 03001234567' };
    if (priority && !reason.trim()) return { ok: false, error: 'A reason is required for priority' };
    const today = Store.today();
    if (Queue.forDay(doctorId, today).some(a => a.phone === phone.trim() && ['Booked', 'Waiting', 'In Consultation'].includes(a.status)))
      return { ok: false, error: 'Patient already has a token today. Use Check-in instead.' };
    const tokenNo = Queue.nextTokenNo(doctorId, today);
    const appt = { id: Store.nextId('appt'), patientId: null, patientName: name.trim(), phone: phone.trim(), doctorId, date: today,
      time: '', source: 'walk-in', status: 'Waiting', tokenNo, priority: !!priority, reason: priority ? reason.trim() : '',
      order: tokenNo, createdAt: Date.now(), checkedInAt: Date.now() };
    const all = Store.get('appointments'); all.push(appt); Store.set('appointments', all);
    return { ok: true, appt };
  },
  // Average consultation minutes: real data after 3 completed visits, else doctor's default
  avgConsult(doctorId) {
    const doc = Store.get('users').find(u => u.id === doctorId);
    const done = Queue.forDay(doctorId).filter(a => a.status === 'Completed' && a.calledAt);
    if (done.length < 3) return (doc && doc.avgConsult) || 10;
    return Math.max(1, Math.round(done.reduce((s, a) => s + (a.completedAt - a.calledAt), 0) / done.length / 60000));
  },
  // Estimated wait = people ahead x average consultation time
  estimate(appt) {
    const ahead = Math.max(Queue.order(appt.doctorId, appt.date).findIndex(a => a.id === appt.id), 0);
    return { ahead, minutes: ahead * Queue.avgConsult(appt.doctorId) };
  }
};
