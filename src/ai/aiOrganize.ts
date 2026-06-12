import { callOllama } from "./ollamaClient";
import { buildOrganizePrompt } from "./prompts";
import { mockParser } from "./mockParser";
import { generateId } from "../utils/id";
import type { DumpBoxItem } from "../types/item";

function cleanJson(raw: string): string {
  let cleaned = raw.trim();
  if (cleaned.startsWith("```")) {
    const match = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (match) cleaned = match[1].trim();
  }
  return cleaned;
}

function validateItems(items: unknown[]): items is DumpBoxItem[] {
  if (!Array.isArray(items)) return false;
  return items.every(
    (item) =>
      item &&
      typeof item === "object" &&
      typeof (item as DumpBoxItem).title === "string" &&
      typeof (item as DumpBoxItem).type === "string" &&
      typeof (item as DumpBoxItem).details === "string" &&
      typeof (item as DumpBoxItem).status === "string"
  );
}

export interface OrganizeResult {
  items: DumpBoxItem[];
  usedAi: boolean;
}

export async function aiOrganize(
  rawText: string,
  baseUrl: string,
  model: string
): Promise<OrganizeResult> {
  try {
    const prompt = buildOrganizePrompt(rawText);
    const raw = await callOllama(prompt, baseUrl, model);
    const cleaned = cleanJson(raw);
    const parsed = JSON.parse(cleaned);

    if (!parsed.items || !validateItems(parsed.items)) {
      throw new Error("Invalid AI response format");
    }

    const now = new Date().toISOString();
    const items: DumpBoxItem[] = parsed.items.map((item: Record<string, unknown>) => ({
      id: generateId(),
      type: item.type as DumpBoxItem["type"],
      title: item.title as string,
      details: item.details as string,
      person: (item.person as string) || "",
      category: (item.category as string) || "",
      status: item.status as DumpBoxItem["status"],
      priority: item.priority as DumpBoxItem["priority"],
      source: "text" as const,
      tags: (item.tags as string[]) || [],
      relatedPeople: [],
      relatedTopics: [],
      createdAt: now,
      updatedAt: now,
    }));

    return { items, usedAi: true };
  } catch {
    const items = mockParser(rawText);
    return { items, usedAi: false };
  }
}
