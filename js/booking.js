/* booking.js - schedules, slot generation, booking, cancelling */
const Booking = {
  toMin(t) { const [h, m] = t.split(':').map(Number); return h * 60 + m; },
  fmt(m) { return String(Math.floor(m / 60)).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0'); },
  // All slots of a doctor's day, generated from the schedule
  slots(doctorId) {
    const s = Store.get('schedules').find(x => x.doctorId === doctorId);
    const out = [];
    if (!s) return out;
    for (let t = Booking.toMin(s.start); t + s.slot <= Booking.toMin(s.end); t += s.slot) out.push(Booking.fmt(t));
    return out;
  },
  // Free slots: not taken, and not already in the past when the date is today
  freeSlots(doctorId, date) {
    const taken = Store.get('appointments')
      .filter(a => a.doctorId === doctorId && a.date === date && a.time && !['Cancelled', 'No-show'].includes(a.status))
      .map(a => a.time);
    const now = new Date(), nowMin = now.getHours() * 60 + now.getMinutes();
    return Booking.slots(doctorId).filter(t => !taken.includes(t) && (date !== Store.today() || Booking.toMin(t) > nowMin));
  },
  book(patientId, doctorId, date, time) {
    if (!date || date < Store.today()) return { ok: false, error: 'Please choose today or a future date' };
    // Re-check at save time so the same slot can never be double-booked
    if (!Booking.freeSlots(doctorId, date).includes(time)) return { ok: false, error: 'That slot was just taken. Please pick another.' };
    const patient = Store.get('users').find(u => u.id === patientId);
    const tokenNo = Queue.nextTokenNo(doctorId, date);
    const appt = {
      id: Store.nextId('appt'), patientId, patientName: patient.name, phone: patient.phone, doctorId, date, time,
      source: 'online', status: 'Booked', tokenNo, priority: false, reason: '', order: tokenNo, createdAt: Date.now()
    };
    const all = Store.get('appointments'); all.push(appt); Store.set('appointments', all);
    return { ok: true, appt };
  },
  // Clinic rule: only Booked appointments, and not within 30 minutes of the slot
  changeError(appt) {
    if (!appt || appt.status !== 'Booked') return 'Only booked appointments can be changed';
    if (appt.date === Store.today()) {
      const now = new Date();
      if (Booking.toMin(appt.time) - (now.getHours() * 60 + now.getMinutes()) < 30) return 'Changes are not allowed within 30 minutes of the slot';
    }
    return null;
  },
  cancel(id) {
    const appt = Store.get('appointments').find(a => a.id === id);
    const err = Booking.changeError(appt);
    if (err) return { ok: false, error: err };
    Store.update('appointments', id, { status: 'Cancelled', completedAt: Date.now() });
    return { ok: true };
  },
  saveSchedule(doctorId, start, end, slot) {
    if (!start || !end) return { ok: false, error: 'Start and end time are required' };
    if (Booking.toMin(end) <= Booking.toMin(start)) return { ok: false, error: 'End time must be after start time' };
    if (!(slot >= 5 && slot <= 60)) return { ok: false, error: 'Slot length must be 5-60 minutes' };
    const list = Store.get('schedules').filter(s => s.doctorId !== doctorId);
    list.push({ doctorId, start, end, slot });
    Store.set('schedules', list);
    return { ok: true };
  }
};
