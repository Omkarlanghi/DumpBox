import type { DumpBoxItem } from "../types/item";

function generateId(): string {
  return crypto.randomUUID();
}

export function mockParser(input: string): DumpBoxItem[] {
  const lines = input.split("\n").filter((l) => l.trim());
  if (lines.length === 0) {
    return [];
  }

  return lines.map((line) => {
    const lower = line.toLowerCase();
    let type: DumpBoxItem["type"] = "task";
    let status: DumpBoxItem["status"] = "today";
    let priority: DumpBoxItem["priority"] = "medium";

    if (lower.includes("bug") || lower.includes("issue")) {
      type = "bug";
      status = "later";
    } else if (lower.includes("idea")) {
      type = "idea";
      status = "later";
      priority = "low";
    } else if (lower.includes("follow up") || lower.includes("waiting")) {
      type = "follow_up";
      status = "waiting";
    } else if (lower.includes("learned") || lower.includes("video")) {
      type = "learning";
    } else if (lower.includes("note") || lower.includes("note:")) {
      type = "note";
      status = "later";
    } else if (lower.includes("remind") || lower.includes("reminder")) {
      type = "reminder";
    }

    const title = line.length > 80 ? line.substring(0, 80) + "..." : line;

    return {
      id: generateId(),
      type,
      title,
      details: line,
      status,
      priority,
      source: "text",
      tags: [],
      relatedPeople: [],
      relatedTopics: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
  });
}
