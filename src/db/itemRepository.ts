import { db } from "./db";
import type { DumpBoxItem, ItemStatus, ItemType } from "../types/item";

export async function createItem(item: DumpBoxItem): Promise<string> {
  await db.items.add(item);
  return item.id;
}

export async function updateItem(item: DumpBoxItem): Promise<void> {
  await db.items.put(item);
}

export async function deleteItem(id: string): Promise<void> {
  await db.items.delete(id);
}

export async function getItem(id: string): Promise<DumpBoxItem | undefined> {
  return db.items.get(id);
}

export async function getAllItems(): Promise<DumpBoxItem[]> {
  return db.items.toArray();
}

export async function getItemsByStatus(status: ItemStatus): Promise<DumpBoxItem[]> {
  return db.items.where("status").equals(status).toArray();
}

export async function getItemsByType(type: ItemType): Promise<DumpBoxItem[]> {
  return db.items.where("type").equals(type).toArray();
}

export async function searchItems(query: string): Promise<DumpBoxItem[]> {
  const all = await db.items.toArray();
  const lower = query.toLowerCase();
  return all.filter(
    (item) =>
      item.title.toLowerCase().includes(lower) ||
      item.details.toLowerCase().includes(lower) ||
      (item.person && item.person.toLowerCase().includes(lower)) ||
      (item.category && item.category.toLowerCase().includes(lower)) ||
      item.tags.some((tag) => tag.toLowerCase().includes(lower))
  );
}

export async function getLatestItems(limit = 5): Promise<DumpBoxItem[]> {
  const all = await db.items.orderBy("createdAt").reverse().toArray();
  return all.slice(0, limit);
}
