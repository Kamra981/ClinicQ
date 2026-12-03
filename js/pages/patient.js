/* patient.js - patient portal: booking, my appointments, live queue, history */
(function () {
  const session = UI.initPage('patient');
  if (!session) return;
  const $ = id => document.getElementById(id);
  let rescheduleId = null; // set while the patient is moving an existing appointment

  UI.fillDoctors($('bk-doctor')); UI.fillDoctors($('lq-doctor'));
  $('bk-date').min = Store.today(); $('bk-date').value = Store.today();
  const mine = () => Store.get('appointments').filter(a => a.patientId === session.id);

  function renderSlots() {
    const free = Booking.freeSlots(Number($('bk-doctor').value), $('bk-date').value);
    $('bk-slots').innerHTML = free.length
      ? free.map(t => `<button class="slot" data-action="book" data-time="${t}">${t}</button>`).join('')
      : '<p class="muted">No free slots on this date. Try another date.</p>';
  }
  function renderMine() {
    const list = mine().filter(a => ['Booked', 'Waiting', 'In Consultation'].includes(a.status)).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    $('my-list').innerHTML = list.length ? list.map(a => `<div class="row"><div class="tok">#${a.tokenNo}</div>
      <div class="info"><strong>${UI.esc(UI.doctorName(a.doctorId))}</strong><small>${a.date} at ${a.time}</small></div>${UI.badge(a.status)}
      <div class="acts">${a.status === 'Booked' ? UI.btn('reschedule', a.id, 'Reschedule') + UI.btn('cancel', a.id, 'Cancel', 'danger') : ''}</div></div>`).join('')
      : '<p class="muted">No upcoming appointments. Book one from the Book tab.</p>';
  }

})();
