import { KEY, parseSave, type Save } from "../state.ts";

export const EXIT_KEY = KEY + ".exit";

// An unloading document can disappear before the browser grants a lock.
// Only the last successful writer may leave a recovery copy. It has no
// authority over a different primary save, even at the same revision.
export function readSaveRaw() {
  const primary = localStorage.getItem(KEY);
  if (primary === null) return null;
  const exit = localStorage.getItem(EXIT_KEY);
  if (exit) {
    try {
      const copy = JSON.parse(exit);
      if (
        copy?.parent === primary &&
        typeof copy.raw === "string" &&
        parseSave(copy.raw)
      ) {
        return copy.raw as string;
      }
    } catch {
      // A malformed recovery copy does not invalidate a good primary save.
    }
  }
  return primary;
}

export function stageExitSave(parent: string, snapshot: Save) {
  const raw = JSON.stringify(snapshot);
  if (raw === parent || localStorage.getItem(KEY) !== parent) return null;
  if (readSaveRaw() !== parent) return null;
  localStorage.setItem(EXIT_KEY, JSON.stringify({ parent, raw }));
  return raw;
}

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
