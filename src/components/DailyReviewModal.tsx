import type { DumpBoxItem } from "../types/item";

interface DailyReviewModalProps {
  items: DumpBoxItem[];
  onClose: () => void;
}

export default function DailyReviewModal({ items, onClose }: DailyReviewModalProps) {
  const todayItems = items.filter((i) => i.status === "today");
  const waitingItems = items.filter((i) => i.status === "waiting");
  const highPriority = items.filter((i) => i.priority === "high" && i.status !== "done");
  const forgottenItems = items.filter(
    (i) => i.status !== "done" && (Date.now() - new Date(i.lastReviewedAt || i.createdAt).getTime()) / (1000 * 60 * 60 * 24) > 7
  );
  const recentIdeas = items
    .filter((i) => i.type === "idea")
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);

  const Section = ({ title, items }: { title: string; items: DumpBoxItem[] }) => (
    <div className="mb-4">
      <h4 className="text-sm font-semibold text-gray-700 mb-2">{title}</h4>
      {items.length === 0 ? (
        <p className="text-xs text-gray-400 ml-2">None</p>
      ) : (
        <ul className="space-y-1 ml-2">
          {items.map((item) => (
            <li key={item.id} className="text-xs text-gray-600 flex items-start gap-1.5">
              <span className="text-gray-300 shrink-0">•</span>
              <span>{item.title}</span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );

  return (
    <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-lg shadow-xl max-h-[80vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-800">Today Review</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">✕</button>
        </div>

        <Section title={`Pending Today (${todayItems.length})`} items={todayItems} />
        <Section title={`Waiting On (${waitingItems.length})`} items={waitingItems} />
        <Section title={`High Priority (${highPriority.length})`} items={highPriority} />
        <Section title={`Forgotten Items (${forgottenItems.length})`} items={forgottenItems} />
        <Section title={`Recent Ideas (${recentIdeas.length})`} items={recentIdeas} />

        <button
          onClick={onClose}
          className="mt-4 w-full py-2 bg-gray-100 text-gray-600 text-sm rounded-lg hover:bg-gray-200"
        >
          Close
        </button>
      </div>
    </div>
  );
}
