import { KEY, parseSave } from "../state.ts";

interface Commit {
  parent: string | null;
  raw: string;
  exit: boolean;
}

const storeName = "writes";
let db: IDBDatabase | undefined;
let records: Commit[] = [];
let lastPublished: string | undefined;
let exitSignals: BroadcastChannel | undefined;

export function canCoordinateSaves() {
  return !!db;
}

// Old saves and manual imports remain readable in localStorage. On startup,
// an exit record can extend only the exact snapshot the tab was playing.
export function readSaveRaw() {
  const primary = localStorage.getItem(KEY);
  return recover(records, primary);
}

export function recover(rows: readonly Commit[], primary: string | null) {
  // A recovered journey can close again before its first regular write.
  // Follow only exact parents and consume each link at most once.
  const exits = new Map<string | null, string>();
  for (const row of rows) if (row.exit) exits.set(row.parent, row.raw);
  let current = primary;
  while (exits.has(current)) {
    const next = exits.get(current)!;
    if (!parseSave(next)) break;
    exits.delete(current);
    current = next;
  }
  return current;
}

function loadRecords(connection: IDBDatabase) {
  return new Promise<Commit[]>((resolve, reject) => {
    const tx = connection.transaction(storeName);
    const request = tx.objectStore(storeName).getAll();
    request.onsuccess = () => resolve(request.result);
    tx.onabort = () => reject(tx.error);
  });
}

// An exit does not touch localStorage, so it produces no storage event.
// Read the store behind the sender's transaction, never a message payload.
export function watchExitSaves(onChange: () => void, onError: () => void) {
  if (!db) return;
  function refresh() {
    if (!db) return;
    void loadRecords(db).then((rows) => {
      records = rows;
      onChange();
    }, onError);
  }
  window.addEventListener("focus", refresh);
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) refresh();
  });
  if (typeof BroadcastChannel !== "undefined") {
    exitSignals = new BroadcastChannel(KEY + ".exit");
    exitSignals.onmessage = refresh;
  }
}

// Open before the title is interactive: even a first run closed immediately
// has a ready connection for the synchronous request in stageExitSave.
export async function prepareSaveStorage() {
  try {
    const connection = await new Promise<IDBDatabase>((resolve, reject) => {
      const open = indexedDB.open(KEY + ".lock", 1);
      let blocked = false;
      open.onupgradeneeded = () => open.result.createObjectStore(storeName);
      open.onerror = () => reject(open.error);
      open.onblocked = () => {
        blocked = true;
        reject(new Error("Save database blocked"));
      };
      open.onsuccess = () => {
        if (blocked) open.result.close();
        else resolve(open.result);
      };
    });
    connection.onversionchange = connection.onclose = () => {
      connection.close();
      db = undefined;
    };
    records = await loadRecords(connection);
    db = connection;
  } catch {
    // The title explicitly offers a temporary session when coordination is
    // unavailable. Never let an uncoordinated writer replace another tab.
    db = undefined;
  }
}

function parentKey(raw: string | null): IDBValidKey {
  return raw === null ? [0] : [1, raw];
}

// Both paths claim the same unique parent key in the same object store.
// add() fails atomically if a competing transaction already consumed it.
// Explicit commit lets the browser finish without running a JS callback in
// a document that may already be gone.
export function stageExitSave(parent: string | null, raw: string) {
  // Only the tab that published this parent may claim its exit slot.
  // A brand new journey has no parent and races via the unique null key.
  if (parent !== null && parent !== lastPublished) return;
  if (!db || readSaveRaw() !== parent) return;
  const tx = db.transaction(storeName, "readwrite");
  tx.objectStore(storeName).add({ parent, raw, exit: true }, parentKey(parent));
  tx.commit?.();
  exitSignals?.postMessage(null);
}

type SaveOperation = (
  current: string | null,
  publish: (raw: string) => void,
) => void;

function transact(operation: SaveOperation): Promise<void> {
  return new Promise((resolve, reject) => {
    if (!db) {
      reject(new Error("Save database unavailable"));
      return;
    }
    const tx = db.transaction(storeName, "readwrite");
    const store = tx.objectStore(storeName);
    tx.onabort = () => reject(tx.error);
    tx.oncomplete = () => resolve();
    const request = store.getAll();
    request.onsuccess = () => {
      try {
        const rows: Commit[] = request.result;
        const last = rows.find((row) => !row.exit);
        const previous = records.find((row) => !row.exit);
        records = rows;
        const disk = localStorage.getItem(KEY);
        // A second renderer may still see its cached localStorage snapshot
        // after a Web Lock changes hands. The transaction sees the actual
        // preceding commit. Never grant that parent to a second writer.
        const primary =
          last &&
          last.raw !== previous?.raw &&
          (last.parent === disk || previous?.raw === disk)
            ? last.raw
            : disk;
        const current = recover(rows, primary);
        operation(current, (raw) => {
          const record: Commit = { parent: current, raw, exit: false };
          // Retain the last transition and discard obsolete recovery copies.
          store.clear();
          store.add(record, parentKey(current));
          localStorage.setItem(KEY, raw);
          lastPublished = raw;
          records = [record];
        });
      } catch (error) {
        tx.abort();
        reject(error);
      }
    };
  });
}

export async function withSaveLock(operation: SaveOperation): Promise<void> {
  // Web Locks preserve request order where available. IndexedDB provides
  // the atomic cross-renderer check on both secure and plain HTTP origins.
  return navigator.locks
    ? navigator.locks.request(KEY, () => transact(operation))
    : transact(operation);
}
