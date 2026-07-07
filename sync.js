// Intercept localStorage to sync with Firebase

const originalSetItem = localStorage.setItem.bind(localStorage);
const SYNC_KEYS = ['cardbills_customers', 'cardbills_transactions', 'cardbills_ledger_entries', 'cardbills_portals'];

localStorage.setItem = function(key, value) {
  originalSetItem(key, value);
  
  if (SYNC_KEYS.includes(key)) {
    if (window.firebaseDB) {
      try {
        window.firebaseDB.write(key, JSON.parse(value));
      } catch(e) {
        console.error("Firebase sync write error:", e);
      }
    }
  }
};

window.addEventListener('firebase-ready', () => {
  console.log("Firebase is ready, starting sync listeners...");
  
  SYNC_KEYS.forEach(key => {
    window.firebaseDB.listen(key, (data) => {
      if (data !== null) {
        originalSetItem(key, JSON.stringify(data));
      } else {
        originalSetItem(key, '[]'); // Default to empty array if null
      }
      // Notify the app that data has been synced
      window.dispatchEvent(new CustomEvent('data-synced', { detail: key }));
    });
  });
});
