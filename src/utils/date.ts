export function daysAgo(dateStr: string): number {
  const diff = Date.now() - new Date(dateStr).getTime();
  return diff / (1000 * 60 * 60 * 24);
}

export function isItemForgotten(
  item: { status: string; lastReviewedAt?: string; createdAt: string },
  thresholdDays: number
): boolean {
  if (item.status === "done") return false;
  const ref = item.lastReviewedAt || item.createdAt;
  return daysAgo(ref) > thresholdDays;
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
