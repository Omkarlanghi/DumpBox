import type { DumpBoxItem } from "../types/item";
import { generateId } from "../utils/id";

export function mockParser(input: string): DumpBoxItem[] {
  const lines = input.split("\n").filter((l) => l.trim());
  if (lines.length === 0) return [];

  return lines.map((line) => {
    const lower = line.toLowerCase();
    let type: DumpBoxItem["type"] = "task";
    let status: DumpBoxItem["status"] = "later";
    let priority: DumpBoxItem["priority"] = "medium";

    if (lower.includes("bug") || lower.includes("issue") || lower.includes("error") || lower.includes("crash") || lower.includes("broken") || lower.includes("not working") || lower.includes("fix ")) {
      type = "bug";
      status = lower.includes("urgent") || lower.includes("asap") || lower.includes("critical") ? "today" : "later";
      priority = lower.includes("urgent") || lower.includes("asap") || lower.includes("critical") ? "high" : "medium";
    } else if (lower.includes("idea") || lower.includes("suggestion") || lower.includes("feature") || lower.includes("imagine")) {
      type = "idea";
      status = "later";
      priority = "low";
    } else if (lower.includes("follow up") || lower.includes("waiting") || lower.includes("pending") || lower.includes("follow-up") || lower.includes("followup")) {
      type = "follow_up";
      status = "waiting";
    } else if (lower.includes("learned") || lower.includes("learning") || lower.includes("video") || lower.includes("tutorial") || lower.includes("article") || lower.includes("read about") || lower.includes("discovered")) {
      type = "learning";
      status = "later";
      priority = "low";
    } else if (lower.includes("note") || lower.includes("note:") || lower.includes("noted")) {
      type = "note";
      status = "later";
    } else if (lower.includes("remind") || lower.includes("reminder") || lower.includes("remember") || lower.includes("call ") || lower.includes("meeting") || lower.includes("appointment") || lower.includes("schedule")) {
      type = "reminder";
      status = "today";
    }

    if (lower.includes("urgent") || lower.includes("asap") || lower.includes("today") || lower.includes("important")) {
      status = "today";
      if (priority === "low") priority = "medium";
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
