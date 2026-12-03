/* admin.js - reports and doctor management */
(function () {
  const session = UI.initPage('admin');
  if (!session) return;
  const $ = id => document.getElementById(id);
  $('rp-from').value = $('rp-to').value = Store.today();

  function fillReportDoctors() {
    $('rp-doctor').innerHTML = '<option value="">All doctors</option>' + UI.doctors().map(d => `<option value="${d.id}">${UI.esc(d.name)}</option>`).join('');
  }
  function renderDoctors() {
    const docs = UI.doctors();
    $('dc-list').innerHTML = docs.length ? docs.map(d => `<div class="row"><div class="info"><strong>${UI.esc(d.name)}</strong>
      <small>${UI.esc(d.specialty)} - login: ${UI.esc(d.phone)}</small></div>${UI.btn('remove', d.id, 'Remove', 'danger')}</div>`).join('')
      : '<p class="muted">No doctors yet. Add one above.</p>';
  }
  // Report: patients seen, average wait (check-in to called), no-show rate
  function runReport() {
    const from = $('rp-from').value, to = $('rp-to').value, doc = $('rp-doctor').value;
    if (!from || !to || from > to) { $('rp-out').innerHTML = '<p class="alert err">Please choose a valid date range.</p>'; return; }
    const list = Store.get('appointments').filter(a => a.date >= from && a.date <= to && (!doc || a.doctorId === Number(doc)));
    if (!list.length) { $('rp-out').innerHTML = '<p class="alert">No data for the selected range.</p>'; return; }
    const done = list.filter(a => a.status === 'Completed'), ns = list.filter(a => a.status === 'No-show');
    const waits = list.filter(a => a.calledAt && a.checkedInAt).map(a => (a.calledAt - a.checkedInAt) / 60000);
    const avg = waits.length ? Math.round(waits.reduce((s, x) => s + x, 0) / waits.length) : 0;
    const rate = done.length + ns.length ? Math.round(ns.length / (done.length + ns.length) * 100) : 0;
    const days = {};
    list.forEach(a => { days[a.date] = days[a.date] || { done: 0, ns: 0 }; if (a.status === 'Completed') days[a.date].done++; if (a.status === 'No-show') days[a.date].ns++; });
    $('rp-out').innerHTML = `<br><div class="grid"><div class="stat"><b>${done.length}</b>Patients seen</div><div class="stat"><b>${avg} min</b>Average wait</div>
      <div class="stat"><b>${rate}%</b>No-show rate</div></div><div class="scroll"><table><tr><th>Date</th><th>Seen</th><th>No-shows</th></tr>` +
      Object.keys(days).sort().map(d => `<tr><td>${d}</td><td>${days[d].done}</td><td>${days[d].ns}</td></tr>`).join('') + '</table></div>';
  }
  // Fills the last 5 days with sample visits so reports look real in a demo
  function addDemo() {
    const all = Store.get('appointments'), names = ['Usman', 'Hina', 'Bilal', 'Ayesha', 'Zain', 'Maryam', 'Hamza', 'Sara'];
    for (let day = 1; day <= 5; day++) {
      const date = new Date(Date.now() - day * 864e5).toLocaleDateString('en-CA');
      UI.doctors().forEach(d => {
        for (let i = 0; i < 6; i++) {
          const t = new Date(date + 'T10:00:00').getTime() + i * 600000;
          all.push({
            id: Store.nextId('appt'), patientId: null, patientName: names[(i + day) % 8], phone: '0300000000' + i, doctorId: d.id, date, time: '',
            source: i % 3 ? 'online' : 'walk-in', status: i === 5 ? 'No-show' : 'Completed', tokenNo: i + 1, priority: false, reason: '', order: i + 1,
            checkedInAt: t, calledAt: t + (8 + i * 3) * 60000, completedAt: t + (20 + i * 3) * 60000
          });
        }
      });
    }
    Store.set('appointments', all);
    $('rp-from').value = new Date(Date.now() - 5 * 864e5).toLocaleDateString('en-CA');
    UI.toast('Demo history added'); runReport();
  }

  $('rp-run').addEventListener('click', runReport);
  $('rp-demo').addEventListener('click', addDemo);
  $('doc-form').addEventListener('submit', e => {
    e.preventDefault();
    const r = Auth.addDoctor($('dc-name').value, $('dc-user').value, $('dc-pw').value, $('dc-spec').value, Number($('dc-avg').value));
    if (r.ok) { UI.toast('Doctor added'); e.target.reset(); $('dc-avg').value = 10; renderDoctors(); fillReportDoctors(); } else UI.toast(r.error, 'err');
  });
  $('dc-list').addEventListener('click', e => {
    const b = e.target.closest('[data-action="remove"]'); if (!b) return;
    const r = Auth.removeDoctor(Number(b.dataset.id));
    if (r.ok) { UI.toast('Doctor removed'); renderDoctors(); fillReportDoctors(); } else UI.toast(r.error, 'err');
  });
  fillReportDoctors(); renderDoctors();
})();
