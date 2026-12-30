// localStorage that never throws. It can be blocked or full, and the page
// should still work then; it just won't remember anything.
const storage = {
  get(key) {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch { /* not saved */ }
  },
};
