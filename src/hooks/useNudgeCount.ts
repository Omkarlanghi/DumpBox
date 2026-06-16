import { useEffect, useState } from "react";
import { getAllItems } from "../db/itemRepository";

const FORGOTTEN_DAYS = 7;
const WAITING_DAYS = 3;

function daysOld(dateStr: string): number {
  return (Date.now() - new Date(dateStr).getTime()) / (1000 * 60 * 60 * 24);
}

function isForgotten(item: { status: string; lastReviewedAt?: string; createdAt: string }): boolean {
  if (item.status === "done") return false;
  const ref = item.lastReviewedAt || item.createdAt;
  return daysOld(ref) > FORGOTTEN_DAYS;
}

function isWaitingLong(item: { status: string; updatedAt: string }): boolean {
  return item.status === "waiting" && daysOld(item.updatedAt) > WAITING_DAYS;
}

function isReminderDue(item: { reminderAt?: string }): boolean {
  if (!item.reminderAt) return false;
  return new Date(item.reminderAt) <= new Date();
}

export function useNudgeCount(refreshKey?: number) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    getAllItems().then((items) => {
      const n = items.filter((i) => isForgotten(i) || isWaitingLong(i) || isReminderDue(i) || (i.status === "today" && i.priority === "high")).length;
      setCount(n);
    });
  }, [refreshKey]);

  return count;
}
