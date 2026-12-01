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

};
