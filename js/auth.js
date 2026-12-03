/* auth.js - login, registration, sessions, role-based access, doctor accounts */
const Auth = {
  // Simple djb2 hash (demo level, passwords are never stored as plain text)
  hash(text) {
    let h = 5381;
    for (const c of text) h = ((h << 5) + h + c.charCodeAt(0)) | 0;
    return 'h' + (h >>> 0).toString(16);
  },
  validatePhone(phone) { return /^03\d{9}$/.test(phone); },
  homePage(role) {
    return { patient: 'patient.html', doctor: 'doctor.html', receptionist: 'reception.html', admin: 'admin.html' }[role];
  },
  login(id, password) {
    if (!id.trim() || !password) return { ok: false, error: 'Phone/username and password are required' };
    const user = Store.get('users').find(u => u.phone === id.trim() && u.password === Auth.hash(password));
    if (!user) return { ok: false, error: 'Invalid phone/username or password' };
    Store.set('session', { id: user.id, role: user.role, name: user.name });
    return { ok: true, user };
  },
  register(name, phone, password) {
    if (!name.trim() || !phone.trim() || !password) return { ok: false, error: 'All fields are required' };
    if (!Auth.validatePhone(phone.trim())) return { ok: false, error: 'Phone must be 11 digits like 03001234567' };
    if (password.length < 6) return { ok: false, error: 'Password must be at least 6 characters' };
    const users = Store.get('users');
    if (users.some(u => u.phone === phone.trim())) return { ok: false, error: 'This phone is already registered. Please log in.' };
    users.push({ id: Store.nextId('user'), name: name.trim(), phone: phone.trim(), password: Auth.hash(password), role: 'patient' });
    Store.set('users', users);
    return Auth.login(phone, password);
  },
  // Role-based access control: wrong role or no session goes back to login
  guard(role) {
    const s = Store.get('session', null);
    if (!s || s.role !== role) { location.href = 'index.html?denied=1'; return null; }
    return s;
  },
  logout() { localStorage.removeItem('cq_session'); location.href = 'index.html'; },
  addDoctor(name, phone, password, specialty, avgConsult) {
    if (!name.trim() || !phone.trim() || !specialty.trim()) return { ok: false, error: 'Name, username and specialty are required' };
    if (!/^[A-Za-z0-9_]+$/.test(phone.trim())) return { ok: false, error: 'Username can only use letters, numbers and underscore' };
    if (password.length < 6) return { ok: false, error: 'Password must be at least 6 characters' };
    if (!(avgConsult >= 1 && avgConsult <= 120)) return { ok: false, error: 'Average consultation must be 1-120 minutes' };
    const users = Store.get('users');
    if (users.some(u => u.phone === phone.trim())) return { ok: false, error: 'This username already exists' };
    const id = Store.nextId('user');
    users.push({ id, name: name.trim(), phone: phone.trim(), password: Auth.hash(password), role: 'doctor', specialty: specialty.trim(), avgConsult });
    Store.set('users', users);
    const schedules = Store.get('schedules'); schedules.push({ doctorId: id, start: '09:00', end: '13:00', slot: 20 });
    Store.set('schedules', schedules);
    return { ok: true };
  },
  removeDoctor(id) {
    const busy = Store.get('appointments').some(a => a.doctorId === id && ['Booked', 'Waiting', 'In Consultation'].includes(a.status));
    if (busy) return { ok: false, error: 'Doctor has active appointments. Handle them first.' };
    Store.set('users', Store.get('users').filter(u => u.id !== id));
    Store.set('schedules', Store.get('schedules').filter(s => s.doctorId !== id));
    return { ok: true };
  }
};
