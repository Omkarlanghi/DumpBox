import { useEffect, useState } from "react";
import { getAllItems } from "../db/itemRepository";
import type { DumpBoxItem } from "../types/item";
import { isItemForgotten } from "../utils/forgotten";
import { seedIfEmpty } from "../utils/seed";
import DailyReviewModal from "../components/DailyReviewModal";

const FORGOTTEN_DAYS = 7;

function Section({ title, items, empty }: { title: string; items: DumpBoxItem[]; empty: string }) {
  return (
    <div className="bg-white border border-gray-200 rounded-lg p-4">
      <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">{title}</h3>
      {items.length === 0 ? (
        <p className="text-sm text-gray-400">{empty}</p>
      ) : (
        <ul className="space-y-2">
          {items.map((item) => (
            <li key={item.id} className="text-sm text-gray-700 flex items-start gap-2">
              <span className="text-gray-300 mt-0.5 shrink-0">•</span>
              <span className="truncate">{item.title}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function DashboardPage() {
  const [items, setItems] = useState<DumpBoxItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showReview, setShowReview] = useState(false);

  useEffect(() => {
    let cancelled = false;
    seedIfEmpty().then(() => getAllItems()).then((all) => {
      if (!cancelled) {
        setItems(all);
        setLoading(false);
      }
    });
    return () => { cancelled = true; };
  }, []);

  if (loading) {
    return (
      <div>
        <h2 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h2>
        <p className="text-sm text-gray-400">Loading...</p>
      </div>
    );
  }

  const todayItems = items.filter((i) => i.status === "today");
  const waitingItems = items.filter((i) => i.status === "waiting");
  const forgottenItems = items.filter((i) => isItemForgotten(i, FORGOTTEN_DAYS));
  const recentIdeas = items.filter((i) => i.type === "idea").sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);
  const recentNotes = items.filter((i) => i.type === "note" || i.type === "learning").sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);
  const recentlyAdded = [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Dashboard</h2>
        <button
          onClick={() => setShowReview(true)}
          className="px-4 py-2 bg-indigo-600 text-white text-sm font-medium rounded-lg hover:bg-indigo-700"
        >
          Daily Review
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Section title="Today's Focus" items={todayItems} empty="Nothing urgent. Enjoy your day." />
        <Section title="Waiting On" items={waitingItems} empty="Nothing waiting." />
        <Section title="Forgotten Items" items={forgottenItems} empty="Nothing forgotten." />
        <Section title="Recent Ideas" items={recentIdeas} empty="No ideas yet." />
        <Section title="Recent Notes" items={recentNotes} empty="No notes yet." />
        <Section title="Recently Added" items={recentlyAdded} empty="Nothing yet." />
      </div>

      {showReview && (
        <DailyReviewModal items={items} onClose={() => setShowReview(false)} />
      )}
    </div>
  );
}
