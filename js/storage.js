/* storage.js - Data Tier: every localStorage read/write goes through here */
const Store = {
  get(key, fallback = []) {
    try { const v = JSON.parse(localStorage.getItem('cq_' + key)); return v === null ? fallback : v; }
    catch (e) { return fallback; }
  },
  set(key, value) { localStorage.setItem('cq_' + key, JSON.stringify(value)); },
  // Auto-increment ids per collection

};
