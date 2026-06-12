import { useCallback, useEffect, useState } from "react";
import { getAllItems } from "../db/itemRepository";
import type { DumpBoxItem } from "../types/item";

interface Nudge {
  id: string;
  type: "forgotten" | "waiting" | "reminder" | "daily_review";
  title: string;
  description: string;
}

const DISMISSED_KEY = "dumpbox_dismissed_nudges";
const REVIEW_KEY = "dumpbox_last_daily_review";

function getDismissed(): Set<string> {
  try {
    const raw = sessionStorage.getItem(DISMISSED_KEY);
    return new Set(raw ? JSON.parse(raw) : []);
  } catch {
    return new Set();
  }
}

function addDismissed(id: string) {
  const set = getDismissed();
  set.add(id);
  sessionStorage.setItem(DISMISSED_KEY, JSON.stringify([...set]));
}

const FORGOTTEN_DAYS = 7;
const WAITING_DAYS = 3;

function daysOld(dateStr: string): number {
  return (Date.now() - new Date(dateStr).getTime()) / (1000 * 60 * 60 * 24);
}

function isForgotten(item: DumpBoxItem): boolean {
  if (item.status === "done") return false;
  const ref = item.lastReviewedAt || item.createdAt;
  return daysOld(ref) > FORGOTTEN_DAYS;
}

function isWaitingLong(item: DumpBoxItem): boolean {
  return item.status === "waiting" && daysOld(item.updatedAt) > WAITING_DAYS;
}

function isReminderDue(item: DumpBoxItem): boolean {
  if (!item.reminderAt) return false;
  return new Date(item.reminderAt) <= new Date();
}

function shouldShowDailyReview(): boolean {
  try {
    const last = localStorage.getItem(REVIEW_KEY);
    if (!last) return true;
    const lastDate = new Date(last).toDateString();
    return lastDate !== new Date().toDateString();
  } catch {
    return true;
  }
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

export default function NudgeSystem() {
  const [nudge, setNudge] = useState<Nudge | null>(null);
  const [visible, setVisible] = useState(false);
  const [evalKey, setEvalKey] = useState(0);

  useEffect(() => {
    if (!visible) return;
    const handler = () => setEvalKey((k) => k + 1);
    document.addEventListener("visibilitychange", handler);
    return () => document.removeEventListener("visibilitychange", handler);
  }, [visible]);

  const showNext = useCallback((nudges: Nudge[]) => {
    const dismissed = getDismissed();
    const next = nudges.find((n) => !dismissed.has(n.id));
    if (next) {
      setNudge(next);
      setTimeout(() => setVisible(true), 500);
    }
  }, []);

  useEffect(() => {
    getAllItems().then((items) => {
      const nudges: Nudge[] = [];

      const forgotten = items.filter(isForgotten);
      if (forgotten.length > 0) {
        nudges.push({
          id: "forgotten",
          type: "forgotten",
          title: "Forgotten Items",
          description: `You have ${forgotten.length} item${forgotten.length > 1 ? "s" : ""} that ${forgotten.length > 1 ? "need" : "needs"} attention.`,
        });
      }

      const waitingLong = items.filter(isWaitingLong);
      if (waitingLong.length > 0) {
        nudges.push({
          id: "waiting_long",
          type: "waiting",
          title: "Waiting Too Long",
          description: `${waitingLong.length} item${waitingLong.length > 1 ? "s are" : " is"} waiting for too long.`,
        });
      }

      const reminders = items.filter(isReminderDue);
      if (reminders.length > 0) {
        nudges.push({
          id: "reminder",
          type: "reminder",
          title: "Reminder Due",
          description: reminders[0].title,
        });
      }

      if (shouldShowDailyReview()) {
        nudges.push({
          id: "daily_review",
          type: "daily_review",
          title: "Daily Review",
          description: "Review your items for today.",
        });
      }

      if (nudges.length > 0) {
        showNext(nudges);
      }
    });
  }, [showNext, evalKey]);

  const handleDismiss = () => {
    if (nudge) {
      addDismissed(nudge.id);
      if (nudge.type === "daily_review") {
        localStorage.setItem(REVIEW_KEY, new Date().toISOString());
      }
    }
    setVisible(false);
    setTimeout(() => setNudge(null), 300);
  };

  if (!nudge) return null;

  return (
    <div
      className={`fixed bottom-24 left-6 z-40 transition-all duration-300 ${
        visible ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
      }`}
    >
      <div className="bg-white border border-gray-200 rounded-xl shadow-lg p-4 w-80">
        <div className="flex items-start justify-between mb-2">
          <div>
            <h4 className="text-sm font-semibold text-gray-800">{nudge.title}</h4>
            <p className="text-xs text-gray-500 mt-0.5">{nudge.description}</p>
          </div>
          <button onClick={handleDismiss} className="text-gray-400 hover:text-gray-600 text-sm ml-2">✕</button>
        </div>
        <button
          onClick={handleDismiss}
          className="w-full mt-2 py-1.5 bg-gray-100 text-gray-600 text-xs rounded-lg hover:bg-gray-200"
        >
          Dismiss
        </button>
      </div>
    </div>
  );
}
