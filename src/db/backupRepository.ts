import { db } from "./db";
import type { DumpBoxItem, DumpBoxSettings } from "../types/item";

export async function exportAllData() {
  const items = await db.items.toArray();
  const settings = await db.settings.get("settings");
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    items,
    settings: settings || null,
  };
}

export async function importReplace(data: { items: DumpBoxItem[]; settings?: DumpBoxSettings | null }) {
  await db.transaction("rw", [db.items, db.settings], async () => {
    await db.items.clear();
    await db.settings.clear();
    await db.items.bulkAdd(data.items);
    if (data.settings) {
      await db.settings.add(data.settings);
    }
  });
}

export async function importMerge(data: { items: DumpBoxItem[]; settings?: DumpBoxSettings | null }) {
  await db.transaction("rw", [db.items, db.settings], async () => {
    for (const item of data.items) {
      const existing = await db.items.get(item.id);
      if (!existing || new Date(item.updatedAt) > new Date(existing.updatedAt)) {
        await db.items.put(item);
      }
    }
    if (data.settings) {
      await db.settings.put(data.settings);
    }
  });
}

export async function clearAllData() {
  await db.transaction("rw", [db.items, db.settings, db.attachments], async () => {
    await db.items.clear();
    await db.settings.clear();
    await db.attachments.clear();
  });
}
