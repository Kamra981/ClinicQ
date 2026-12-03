/* doctor.js - doctor console: call next, skip, complete, schedule */
(function () {
  const session = UI.initPage('doctor');
  if (!session) return;
  const $ = id => document.getElementById(id);

  function render() {
    const q = Queue.order(session.id), serving = q.find(a => a.status === 'In Consultation');
    $('dq-now').textContent = serving ? '#' + serving.tokenNo : '-';
    $('dq-wait').textContent = q.filter(a => a.status === 'Waiting').length;
    const list = Queue.pending(session.id);
    $('dq-list').innerHTML = list.length ? list.map(a => UI.row(a, UI.actionsFor(a, 'doctor'))).join('')
      : '<p class="muted">No patients for today yet.</p>';
  }
  function loadSchedule() {
    const s = Store.get('schedules').find(x => x.doctorId === session.id);
    if (!s) return;
    $('sch-start').value = s.start; $('sch-end').value = s.end; $('sch-slot').value = s.slot;
    $('sch-info').textContent = `${Booking.slots(session.id).length} slots per day are open for booking.`;
  }

  $('next-btn').addEventListener('click', () => {
    const r = Queue.callNext(session.id);
    if (r.ok) UI.toast('Calling token #' + r.appt.tokenNo); else UI.toast(r.error, 'err');
    render();
  });
  $('sch-form').addEventListener('submit', e => {
    e.preventDefault();
    const r = Booking.saveSchedule(session.id, $('sch-start').value, $('sch-end').value, Number($('sch-slot').value));
    if (r.ok) { UI.toast('Schedule saved'); loadSchedule(); } else UI.toast(r.error, 'err');
  });
  UI.bindQueueActions($('dq-list'), render);
  window.addEventListener('storage', render);
  setInterval(render, 4000);
  render(); loadSchedule();
})();
