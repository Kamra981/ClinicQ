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
  }
};
