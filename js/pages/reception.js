/* reception.js - walk-in tokens, check-in, no-show, priority */
(function () {
  const session = UI.initPage('receptionist');
  if (!session) return;
  const $ = id => document.getElementById(id);
  UI.fillDoctors($('rc-doctor'));
  const doctorId = () => Number($('rc-doctor').value);

  function render() {
    const list = Queue.pending(doctorId());
    $('rc-list').innerHTML = list.length ? list.map(a => UI.row(a, UI.actionsFor(a, 'receptionist'))).join('')
      : '<p class="muted">No patients for this doctor today.</p>';
  }
  $('wi-prio').addEventListener('change', () => { $('wi-reason-wrap').hidden = !$('wi-prio').checked; });
  $('walkin-form').addEventListener('submit', e => {
    e.preventDefault();
    const r = Queue.addWalkIn(doctorId(), $('wi-name').value, $('wi-phone').value, $('wi-prio').checked, $('wi-reason').value);
    if (!r.ok) { UI.toast(r.error, 'err'); return; }
    $('wi-result').innerHTML = `<p class="alert">Token issued: <strong>#${r.appt.tokenNo}</strong> for ${UI.esc(r.appt.patientName)}</p>`;
    e.target.reset(); $('wi-reason-wrap').hidden = true;
    UI.toast('Token #' + r.appt.tokenNo + ' issued'); render();
  });
  $('rc-doctor').addEventListener('change', render);
  UI.bindQueueActions($('rc-list'), render);
  window.addEventListener('storage', render);
  setInterval(render, 4000);
  render();
})();
