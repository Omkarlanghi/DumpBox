import type { DumpBoxItem } from "../types/item";
import { createItem } from "../db/itemRepository";
import { getAllItems } from "../db/itemRepository";
import { generateId } from "./id";

function makeItem(overrides: Partial<DumpBoxItem>): DumpBoxItem {
  const now = new Date().toISOString();
  return {
    id: generateId(),
    type: "task",
    title: "",
    details: "",
    status: "today",
    priority: "medium",
    source: "text",
    tags: [],
    relatedPeople: [],
    relatedTopics: [],
    createdAt: now,
    updatedAt: now,
    ...overrides,
  };
}

export async function seedIfEmpty() {
  const existing = await getAllItems();
  if (existing.length > 0) return;

  const items: DumpBoxItem[] = [
    makeItem({
      type: "task",
      title: "Fix login bug on staging",
      details: "Users reporting 500 error when logging in with Google OAuth",
      status: "today",
      priority: "high",
      tags: ["bug", "auth", "staging"],
    }),
    makeItem({
      type: "idea",
      title: "Dark mode theme",
      details: "Add system-wide dark mode toggle in settings",
      status: "later",
      priority: "low",
      tags: ["UI", "theme"],
    }),
    makeItem({
      type: "follow_up",
      title: "Follow up with Himesh on device logs",
      details: "Himesh said device logs 500 issue will be fixed later",
      person: "Himesh",
      status: "waiting",
      priority: "medium",
      tags: ["device logs", "follow-up"],
    }),
    makeItem({
      type: "learning",
      title: "RTPS protocol overview",
      details: "Learned about RTPS protocol from the video tutorial",
      status: "later",
      priority: "low",
      tags: ["RTPS", "protocol", "learning"],
    }),
    makeItem({
      type: "bug",
      title: "OpenAPI validation fails in UAV demo",
      details: "OpenAPI test only works in UAV demo environment, not staging",
      status: "today",
      priority: "high",
      tags: ["OpenAPI", "UAV", "QA"],
    }),
  ];

  for (const item of items) {
    await createItem(item);
  }

  console.log("Seeded 5 demo items");
}
