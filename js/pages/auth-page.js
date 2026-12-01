/* auth-page.js - handles the login and register forms */
(function () {
  Store.seed();
  const msg = document.getElementById('auth-msg');
  const show = text => { msg.textContent = text; msg.hidden = false; };
  if (location.search.includes('denied')) show('Access denied. Please log in with the right account.');

  const login = document.getElementById('login-form');
  if (login) login.addEventListener('submit', e => {
    e.preventDefault();
    const r = Auth.login(document.getElementById('login-id').value, document.getElementById('login-pw').value);
    if (r.ok) location.href = Auth.homePage(r.user.role); else show(r.error);
  });
  const reg = document.getElementById('register-form');
  if (reg) reg.addEventListener('submit', e => {
    e.preventDefault();
    const r = Auth.register(document.getElementById('reg-name').value, document.getElementById('reg-phone').value, document.getElementById('reg-pw').value);
    if (r.ok) location.href = Auth.homePage('patient'); else show(r.error);
  });
})();
