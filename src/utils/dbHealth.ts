import { db } from "../db/db";
import type { DumpBoxItem } from "../types/item";

export async function checkDbHealth(): Promise<{ ok: boolean; message: string }> {
  try {
    if (!window.indexedDB) return { ok: false, message: "IndexedDB is not available in this browser" };
    await db.open();
    const count = await db.items.count();
    return { ok: true, message: `DB open. ${count} items.` };
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : String(e) };
  }
}

export async function writeItemWithFallback(item: DumpBoxItem): Promise<void> {
  try {
    await db.open();
    await db.items.add(item);
    return;
  } catch (dexieErr) {
    console.warn("Dexie add failed, trying raw IndexedDB:", dexieErr);
  }

  const dbName = "DumpBoxDatabase";
  const storeName = "items";
  try {
    const request = window.indexedDB.open(dbName, 1);
    await new Promise<void>((resolve, reject) => {
      let timeout = setTimeout(() => reject(new Error("IndexedDB open timed out")), 3000);
      request.onerror = () => { clearTimeout(timeout); reject(request.error); };
      request.onsuccess = () => {
        clearTimeout(timeout);
        const tx = request.result.transaction(storeName, "readwrite");
        const store = tx.objectStore(storeName);
        const addReq = store.add(item);
        let addTimeout = setTimeout(() => reject(new Error("IndexedDB add timed out")), 3000);
        addReq.onsuccess = () => { clearTimeout(addTimeout); resolve(); };
        addReq.onerror = () => { clearTimeout(addTimeout); reject(addReq.error); };
      };
    });
  } catch (rawErr) {
    const msg = rawErr instanceof Error ? rawErr.message : String(rawErr);
    throw new Error("IndexedDB write failed - " + msg);
  }
}
