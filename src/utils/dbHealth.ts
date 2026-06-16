import { db } from "../db/db";
import type { DumpBoxItem } from "../types/item";

function timeout(ms: number): Promise<never> {
  return new Promise((_, reject) => setTimeout(() => reject(new Error(`Timed out after ${ms}ms`)), ms));
}

export async function checkDbHealth(): Promise<{ ok: boolean; message: string }> {
  try {
    if (!window.indexedDB) return { ok: false, message: "IndexedDB is not available in this browser" };
    await Promise.race([db.open(), timeout(3000)]);
    const count = await Promise.race([db.items.count(), timeout(3000)]);
    return { ok: true, message: `DB open. ${count} items.` };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : String(e) };
  }
}

export async function writeItemWithFallback(item: DumpBoxItem): Promise<void> {
  try {
    await Promise.race([
      db.open().then(() => db.items.add(item)),
      timeout(2000),
    ]);
    return;
  } catch (dexieErr) {
    console.warn("Dexie path failed, trying raw IndexedDB:", dexieErr);
  }

  const dbName = "DumpBoxDatabase";
  const storeName = "items";
  try {
    const request = window.indexedDB.open(dbName, 1);
    await new Promise<void>((resolve, reject) => {
      const openTimeout = setTimeout(() => reject(new Error("IDB open timed out")), 2000);
      request.onerror = () => { clearTimeout(openTimeout); reject(request.error); };
      request.onsuccess = () => {
        clearTimeout(openTimeout);
        const tx = request.result.transaction(storeName, "readwrite");
        const store = tx.objectStore(storeName);
        const addReq = store.add(item);
        const addTimeout = setTimeout(() => reject(new Error("IDB add timed out")), 2000);
        addReq.onsuccess = () => { clearTimeout(addTimeout); resolve(); };
        addReq.onerror = () => { clearTimeout(addTimeout); reject(addReq.error); };
      };
    });
  } catch (rawErr) {
    const msg = rawErr instanceof Error ? rawErr.message : String(rawErr);
    throw new Error("All storage paths failed - " + msg, { cause: rawErr });
  }
}
