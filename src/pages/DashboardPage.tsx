import { useEffect, useState } from "react";
import { getAllItems } from "../db/itemRepository";
import type { DumpBoxItem } from "../types/item";

const FORGOTTEN_DAYS = 7;

function daysAgo(dateStr: string): number {
  const diff = Date.now() - new Date(dateStr).getTime();
  return diff / (1000 * 60 * 60 * 24);
}

function isForgotten(item: DumpBoxItem): boolean {
  if (item.status === "done") return false;
  const ref = item.lastReviewedAt || item.createdAt;
  return daysAgo(ref) > FORGOTTEN_DAYS;
}

export default function DashboardPage() {
  const [items, setItems] = useState<DumpBoxItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllItems().then((all) => {
      setItems(all);
      setLoading(false);
    });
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
  const forgottenItems = items.filter(isForgotten);
  const recentIdeas = items.filter((i) => i.type === "idea").sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);
  const recentNotes = items.filter((i) => i.type === "note" || i.type === "learning").sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);
  const recentlyAdded = [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5);

  const Section = ({ title, items, empty }: { title: string; items: DumpBoxItem[]; empty: string }) => (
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

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Section title="Today's Focus" items={todayItems} empty="Nothing urgent. Enjoy your day." />
        <Section title="Waiting On" items={waitingItems} empty="Nothing waiting." />
        <Section title="Forgotten Items" items={forgottenItems} empty="Nothing forgotten." />
        <Section title="Recent Ideas" items={recentIdeas} empty="No ideas yet." />
        <Section title="Recent Notes" items={recentNotes} empty="No notes yet." />
        <Section title="Recently Added" items={recentlyAdded} empty="Nothing yet." />
      </div>
    </div>
  );
}
