import Dexie from "dexie";
import type { Table } from "dexie";
import type { DumpBoxItem, Attachment, DumpBoxSettings } from "../types/item";

export class DumpBoxDatabase extends Dexie {
  items!: Table<DumpBoxItem, string>;
  attachments!: Table<Attachment, string>;
  settings!: Table<DumpBoxSettings, string>;

  constructor() {
    super("DumpBoxDatabase");

    this.version(1).stores({
      items: "id, type, status, priority, person, category, createdAt, updatedAt, lastReviewedAt",
      attachments: "id, itemId, type, createdAt",
      settings: "id",
    });
  }
}

export const db = new DumpBoxDatabase();
