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
  function renderHistory() {
    const list = mine().filter(a => ['Completed', 'No-show', 'Cancelled'].includes(a.status)).sort((a, b) => b.date.localeCompare(a.date));
    $('hist-list').innerHTML = list.length ? list.map(a => `<div class="row"><div class="tok">#${a.tokenNo}</div>
      <div class="info"><strong>${UI.esc(UI.doctorName(a.doctorId))}</strong><small>${a.date} at ${a.time}</small></div>${UI.badge(a.status)}</div>`).join('')
      : '<p class="muted">No past visits yet.</p>';
  }
  function renderQueue() {
    const d = Number($('lq-doctor').value), q = Queue.order(d), serving = q.find(a => a.status === 'In Consultation');
    const my = mine().find(a => a.doctorId === d && a.date === Store.today() && ['Booked', 'Waiting', 'In Consultation'].includes(a.status));
    let html = `<p class="muted">Now serving</p><div class="now">${serving ? '#' + serving.tokenNo : 'Queue not started'}</div>`;
    if (!my) html += '<p class="alert">You have no token for this doctor today. Book an appointment first.</p>';
    else if (my.status === 'Booked') html += `<p class="alert">Your token is #${my.tokenNo}. Please check in at reception when you arrive.</p>`;
    else if (my.status === 'In Consultation') html += '<p class="alert">It is your turn. Please go in.</p>';
    else {
      const e = Queue.estimate(my);
      html += `<div class="grid"><div class="stat"><b>#${my.tokenNo}</b>Your token</div><div class="stat"><b>${e.ahead}</b>Patients ahead</div>
        <div class="stat"><b>${e.minutes}-${e.minutes + Queue.avgConsult(d)} min</b>Estimated wait</div></div>`;
      if (e.ahead <= 3) html += '<p class="alert">Your turn is near. Please be ready at the clinic.</p>'; // in-app reminder
    }
    html += '<h3>Tokens waiting</h3>' + (q.length ? q.map(a => `<div class="row"><div class="tok">#${a.tokenNo}</div>${UI.badge(a.status)}${a.priority ? '<span class="badge b-Priority">Priority</span>' : ''}</div>`).join('') : '<p class="muted">Nobody is waiting.</p>');
    $('lq-body').innerHTML = html;
  }
  function renderAll() { renderSlots(); renderMine(); renderHistory(); renderQueue(); }

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-action]'); if (!b) return;
    const a = b.dataset.action, id = Number(b.dataset.id);
    if (a === 'book') {
      const doc = Number($('bk-doctor').value), date = $('bk-date').value;
      const r = rescheduleId ? Booking.reschedule(rescheduleId, session.id, doc, date, b.dataset.time)
                             : Booking.book(session.id, doc, date, b.dataset.time);
      if (!r.ok) { UI.toast(r.error, 'err'); renderSlots(); return; }
      if (rescheduleId) { rescheduleId = null; $('rs-note').hidden = true; }
      const t = r.appt;
      $('bk-result').innerHTML = `<div class="card"><h2>Booking confirmed</h2><div class="now">Token #${t.tokenNo}</div>
        <p>Appointment ID ${t.id} - ${UI.esc(UI.doctorName(t.doctorId))} - ${t.date} at ${t.time}</p></div>`;
      UI.toast('Appointment booked'); renderAll();
    } else if (a === 'cancel') {
      const r = Booking.cancel(id);
      if (r.ok) UI.toast('Appointment cancelled'); else UI.toast(r.error, 'err');
      renderAll();
    } else if (a === 'cancel-reschedule') {
      rescheduleId = null; $('rs-note').hidden = true;
    } else if (a === 'reschedule') {
      const err = Booking.changeError(Store.get('appointments').find(x => x.id === id));
      if (err) { UI.toast(err, 'err'); return; }
      rescheduleId = id; $('rs-note').hidden = false; UI.showTab('book');
    }
  });
  $('bk-doctor').addEventListener('change', renderSlots);
  $('bk-date').addEventListener('change', renderSlots);
  $('lq-doctor').addEventListener('change', renderQueue);
  window.addEventListener('storage', renderAll);
  setInterval(renderQueue, 4000); // live refresh
  renderAll();
})();
