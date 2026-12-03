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
  btn(action, id, label, cls = 'sec') { return `<button class="btn sm ${cls}" data-action="${action}" data-id="${id}">${label}</button>`; },
  // Buttons shown on a queue row depend on the token status and the user's role
  actionsFor(a, role) {
    const prio = UI.btn('priority', a.id, a.priority ? 'Remove priority' : 'Priority');
    if (a.status === 'In Consultation') return UI.btn('complete', a.id, 'Complete', '') + UI.btn('noshow', a.id, 'No-show', 'danger');
    if (a.status === 'Waiting') return (role === 'doctor' ? UI.btn('skip', a.id, 'Skip') : '') + prio + UI.btn('noshow', a.id, 'No-show', 'danger');
    if (a.status === 'Booked') return (role === 'receptionist' ? UI.btn('checkin', a.id, 'Check in', '') : '') + UI.btn('noshow', a.id, 'No-show', 'danger');
    return '';
  },
  row(a, actions = '') {
    return `<div class="row ${a.priority ? 'prio' : ''}"><div class="tok">#${a.tokenNo}</div>
      <div class="info"><strong>${UI.esc(a.patientName)}</strong> ${a.priority ? '<span class="badge b-Priority">Priority</span>' : ''}
      <small>${a.time ? a.time : 'Walk-in'} - ${a.source}${a.reason ? ' - ' + UI.esc(a.reason) : ''}</small></div>
      ${UI.badge(a.status)}<div class="acts">${actions}</div></div>`;
  },
  // One click handler for queue buttons, used by the doctor and reception pages
  bindQueueActions(root, refresh) {
    root.addEventListener('click', e => {
      const b = e.target.closest('[data-action]'); if (!b) return;
      const id = Number(b.dataset.id); let r;
      switch (b.dataset.action) {
        case 'complete': r = Queue.finish(id, 'Completed'); break;
        case 'noshow': r = Queue.finish(id, 'No-show'); break;
        case 'skip': r = Queue.skip(id); break;
        case 'checkin': r = Queue.checkIn(id); break;
        case 'priority': {
          const a = Store.get('appointments').find(x => x.id === id);
          if (a.priority) { r = Queue.setPriority(id, '', false); break; }
          const reason = prompt('Reason for priority / emergency?');
          if (reason === null) return;
          r = Queue.setPriority(id, reason, true); break;
        }
        default: return;
      }
      if (r.ok) UI.toast('Updated'); else UI.toast(r.error, 'err');
      refresh();
    });
  }
};
