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

};
