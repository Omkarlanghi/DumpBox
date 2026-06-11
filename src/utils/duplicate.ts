import type { DumpBoxItem } from "../types/item";

function similarity(a: string, b: string): number {
  const aLower = a.toLowerCase().trim();
  const bLower = b.toLowerCase().trim();
  if (aLower === bLower) return 1;
  const aWords = new Set(aLower.split(/\s+/));
  const bWords = bLower.split(/\s+/);
  const matches = bWords.filter((w) => aWords.has(w)).length;
  const total = Math.max(aWords.size, bWords.length);
  return total === 0 ? 0 : matches / total;
}

export interface DuplicateWarning {
  newItem: DumpBoxItem;
  existingItem: DumpBoxItem;
  score: number;
}

export async function findDuplicates(
  newItems: DumpBoxItem[],
  existingItems: DumpBoxItem[]
): Promise<DuplicateWarning[]> {
  const warnings: DuplicateWarning[] = [];

  for (const newItem of newItems) {
    for (const existingItem of existingItems) {
      const titleScore = similarity(newItem.title, existingItem.title);
      const detailsScore = similarity(newItem.details, existingItem.details);
      const bestScore = Math.max(titleScore, detailsScore);

      if (bestScore >= 0.5) {
        warnings.push({ newItem, existingItem, score: bestScore });
        break;
      }
    }
  }

  return warnings;
}
