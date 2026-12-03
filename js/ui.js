/* ui.js - DOM helpers shared by all pages */
const UI = {
  esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); },
  toast(msg, type = 'ok') {
    const t = document.createElement('div');
    t.className = 'toast ' + type; t.textContent = msg; t.setAttribute('role', 'status');
    document.body.appendChild(t); setTimeout(() => t.remove(), 3000);
  },
  doctors() { return Store.get('users').filter(u => u.role === 'doctor'); },
  doctorName(id) { const u = Store.get('users').find(x => x.id === id); return u ? u.name : 'Unknown'; },
  fillDoctors(select) {
    select.innerHTML = UI.doctors().map(d => `<option value="${d.id}">${UI.esc(d.name)} (${UI.esc(d.specialty)})</option>`).join('');
  },

};
