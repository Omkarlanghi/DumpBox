import type { DumpBoxItem } from "../types/item";

interface ItemCardProps {
  item: DumpBoxItem;
  onChange: (item: DumpBoxItem) => void;
  onRemove: () => void;
}

const typeColors: Record<string, string> = {
  task: "bg-blue-100 text-blue-800",
  note: "bg-gray-100 text-gray-800",
  idea: "bg-yellow-100 text-yellow-800",
  bug: "bg-red-100 text-red-800",
  follow_up: "bg-purple-100 text-purple-800",
  reminder: "bg-orange-100 text-orange-800",
  learning: "bg-green-100 text-green-800",
};

const statusColors: Record<string, string> = {
  today: "bg-indigo-100 text-indigo-800",
  waiting: "bg-amber-100 text-amber-800",
  later: "bg-slate-100 text-slate-800",
  done: "bg-emerald-100 text-emerald-800",
};

export default function ItemCard({ item, onChange, onRemove }: ItemCardProps) {
  return (
    <div className="border border-gray-200 rounded-lg p-4 bg-white shadow-sm">
      <div className="flex items-start justify-between mb-2">
        <div className="flex gap-2">
          <span className={`text-xs font-medium px-2 py-0.5 rounded ${typeColors[item.type] || typeColors.task}`}>
            {item.type}
          </span>
          <span className={`text-xs font-medium px-2 py-0.5 rounded ${statusColors[item.status] || statusColors.today}`}>
            {item.status}
          </span>
          {item.priority === "high" && (
            <span className="text-xs font-medium px-2 py-0.5 rounded bg-red-50 text-red-700">
              high
            </span>
          )}
        </div>
        <button
          onClick={onRemove}
          className="text-gray-400 hover:text-red-500 text-sm"
        >
          ✕
        </button>
      </div>

      <input
        className="w-full text-sm font-medium text-gray-800 mb-1 bg-transparent border-b border-transparent focus:border-gray-300 focus:outline-none pb-1"
        value={item.title}
        onChange={(e) => onChange({ ...item, title: e.target.value })}
        placeholder="Title"
      />

      <textarea
        className="w-full text-sm text-gray-600 bg-transparent border-b border-transparent focus:border-gray-300 focus:outline-none pb-1 mb-2 resize-none"
        value={item.details}
        onChange={(e) => onChange({ ...item, details: e.target.value })}
        placeholder="Details"
        rows={2}
      />

      <div className="flex gap-2 flex-wrap text-xs text-gray-500">
        <input
          className="flex-1 min-w-[100px] bg-gray-50 rounded px-2 py-1 border border-gray-200 focus:outline-none focus:border-gray-400"
          value={item.person || ""}
          onChange={(e) => onChange({ ...item, person: e.target.value })}
          placeholder="Person"
        />
        <input
          className="flex-1 min-w-[100px] bg-gray-50 rounded px-2 py-1 border border-gray-200 focus:outline-none focus:border-gray-400"
          value={item.category || ""}
          onChange={(e) => onChange({ ...item, category: e.target.value })}
          placeholder="Category"
        />
      </div>
    </div>
  );
}
