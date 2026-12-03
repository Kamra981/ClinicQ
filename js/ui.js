/* ui.js - DOM helpers shared by all pages */
const UI = {
  esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); },
  toast(msg, type = 'ok') {
    const t = document.createElement('div');
    t.className = 'toast ' + type; t.textContent = msg; t.setAttribute('role', 'status');
    document.body.appendChild(t); setTimeout(() => t.remove(), 3000);
  },
  badge(status) { return `<span class="badge b-${status.replace(/\s/g, '')}">${UI.esc(status)}</span>`; },
  doctors() { return Store.get('users').filter(u => u.role === 'doctor'); },
  doctorName(id) { const u = Store.get('users').find(x => x.id === id); return u ? u.name : 'Unknown'; },
  fillDoctors(select) {
    select.innerHTML = UI.doctors().map(d => `<option value="${d.id}">${UI.esc(d.name)} (${UI.esc(d.specialty)})</option>`).join('');
  },
  // Common page start: seed data, check role, wire tabs and logout
  initPage(role) {
    Store.seed();
    const session = Auth.guard(role);
    if (!session) return null;
    document.getElementById('user-name').textContent = session.name;
    document.addEventListener('click', e => {
      const tab = e.target.closest('[data-tab]');
      if (tab) UI.showTab(tab.dataset.tab);
      if (e.target.closest('[data-action="logout"]')) Auth.logout();
    });
    UI.showTab(document.querySelector('[data-tab]').dataset.tab);
    return session;
  },
  showTab(id) {
    document.querySelectorAll('.panel').forEach(p => { p.hidden = p.id !== 'tab-' + id; });
    document.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('active', b.dataset.tab === id));
  },

};
