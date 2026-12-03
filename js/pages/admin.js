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

})();
