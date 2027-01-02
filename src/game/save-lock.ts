import { KEY } from "../state.ts";

// localStorage has no atomic compare-and-set. Hold the origin-wide lock
// through the synchronous read, revision check and write, including resets.
export function withSaveLock(commit: () => void): Promise<void> {
  if (window.navigator.locks) {
    return window.navigator.locks.request(KEY, commit);
  }
  // Web Locks require a secure context. On HTTP, same-store read/write
  // transactions also run exclusively across tabs. Keep saves in localStorage.
  return new Promise((resolve, reject) => {
    const open = indexedDB.open(KEY + ".lock", 1);
    open.onupgradeneeded = () => open.result.createObjectStore("writes");
    open.onerror = () => reject(open.error);
    open.onsuccess = () => {
      const db = open.result;
      try {
        const tx = db.transaction("writes", "readwrite");
        tx.onabort = () => reject(tx.error);
        tx.oncomplete = () => resolve();
        tx.objectStore("writes").get(KEY).onsuccess = () => {
          try {
            commit();
          } catch (error) {
            // Keep quota and privacy failures inside the same error path as
            // Web Locks instead of leaking an uncaught IndexedDB event error.
            tx.abort();
            reject(error);
          }
        };
      } catch (error) {
        reject(error);
      } finally {
        db.close();
      }
    };
  });
}
