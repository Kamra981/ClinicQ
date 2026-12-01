/* storage.js - Data Tier: every localStorage read/write goes through here */
const Store = {
  get(key, fallback = []) {
    try { const v = JSON.parse(localStorage.getItem('cq_' + key)); return v === null ? fallback : v; }
    catch (e) { return fallback; }
  },
  set(key, value) { localStorage.setItem('cq_' + key, JSON.stringify(value)); },
  // Auto-increment ids per collection
  nextId(name) { const n = Store.get('seq_' + name, 0) + 1; Store.set('seq_' + name, n); return n; },
  // Merge a patch into one record of a collection
  update(key, id, patch) {
    const list = Store.get(key);
    const i = list.findIndex(x => x.id === id);
    if (i < 0) return null;
    Object.assign(list[i], patch);
    Store.set(key, list);
    return list[i];
  },
  today() { return new Date().toLocaleDateString('en-CA'); }, // YYYY-MM-DD
  // Loads default accounts and schedules the first time the app opens
  seed() {
    if (Store.get('users').length) return;
    const h = Auth.hash;
    Store.set('users', [
      { id: 1, name: 'Clinic Admin', phone: 'admin', password: h('admin123'), role: 'admin' },
      { id: 2, name: 'Dr. Ahmed Khan', phone: 'doctor1', password: h('doc123'), role: 'doctor', specialty: 'General Physician', avgConsult: 10 },
      { id: 3, name: 'Dr. Sana Malik', phone: 'doctor2', password: h('doc123'), role: 'doctor', specialty: 'Pediatrician', avgConsult: 15 },
      { id: 4, name: 'Reception Desk', phone: 'reception', password: h('rec123'), role: 'receptionist' },
      { id: 5, name: 'Ali Raza', phone: '03001234567', password: h('pat123'), role: 'patient' }
    ]);
    Store.set('seq_user', 5);
    Store.set('schedules', [
      { doctorId: 2, start: '09:00', end: '17:00', slot: 20 },
      { doctorId: 3, start: '10:00', end: '18:00', slot: 30 }
    ]);
    Store.set('appointments', []);
  }
};
