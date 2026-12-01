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

};
