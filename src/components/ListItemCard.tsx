import { useState } from "react";
import type { DumpBoxItem, ItemStatus } from "../types/item";
import { updateItem, deleteItem } from "../db/itemRepository";

interface ListItemCardProps {
  item: DumpBoxItem;
  onUpdate: () => void;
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

export default function ListItemCard({ item, onUpdate }: ListItemCardProps) {
  const [editing, setEditing] = useState(false);
  const [editItem, setEditItem] = useState(item);

  const handleSaveEdit = async () => {
    await updateItem({ ...editItem, updatedAt: new Date().toISOString() });
    setEditing(false);
    onUpdate();
  };

  const handleDelete = async () => {
    await deleteItem(item.id);
    onUpdate();
  };

  const handleStatusChange = async (status: ItemStatus) => {
    await updateItem({ ...item, status, updatedAt: new Date().toISOString() });
    onUpdate();
  };

  const handleMarkReviewed = async () => {
    await updateItem({ ...item, lastReviewedAt: new Date().toISOString() });
    onUpdate();
  };

  if (editing) {
    return (
      <div className="border border-gray-200 rounded-lg p-4 bg-white shadow-sm">
        <input
          className="w-full text-sm font-medium text-gray-800 mb-1 bg-transparent border-b border-gray-300 pb-1 focus:outline-none"
          value={editItem.title}
          onChange={(e) => setEditItem({ ...editItem, title: e.target.value })}
        />
        <textarea
          className="w-full text-sm text-gray-600 bg-transparent border-b border-gray-300 pb-1 mb-2 resize-none focus:outline-none"
          value={editItem.details}
          onChange={(e) => setEditItem({ ...editItem, details: e.target.value })}
          rows={2}
        />
        <div className="flex gap-2 flex-wrap text-xs text-gray-500 mb-3">
          <input
            className="flex-1 min-w-[80px] bg-gray-50 rounded px-2 py-1 border border-gray-200 focus:outline-none"
            value={editItem.person || ""}
            onChange={(e) => setEditItem({ ...editItem, person: e.target.value })}
            placeholder="Person"
          />
          <input
            className="flex-1 min-w-[80px] bg-gray-50 rounded px-2 py-1 border border-gray-200 focus:outline-none"
            value={editItem.category || ""}
            onChange={(e) => setEditItem({ ...editItem, category: e.target.value })}
            placeholder="Category"
          />
        </div>
        <div className="flex gap-2">
          <button onClick={handleSaveEdit} className="px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700">Save</button>
          <button onClick={() => setEditing(false)} className="px-3 py-1 bg-gray-100 text-gray-600 text-xs rounded hover:bg-gray-200">Cancel</button>
        </div>
      </div>
    );
  }

  return (
    <div className="border border-gray-200 rounded-lg p-4 bg-white shadow-sm">
      <div className="flex items-start justify-between mb-2">
        <div className="flex gap-2 flex-wrap">
          <span className={`text-xs font-medium px-2 py-0.5 rounded ${typeColors[item.type] || typeColors.task}`}>
            {item.type}
          </span>
          <span className={`text-xs font-medium px-2 py-0.5 rounded ${statusColors[item.status] || statusColors.today}`}>
            {item.status}
          </span>
          {item.priority === "high" && (
            <span className="text-xs font-medium px-2 py-0.5 rounded bg-red-50 text-red-700">high</span>
          )}
          {item.priority === "low" && (
            <span className="text-xs font-medium px-2 py-0.5 rounded bg-gray-50 text-gray-500">low</span>
          )}
        </div>
        <span className="text-xs text-gray-400 shrink-0 ml-2">
          {new Date(item.createdAt).toLocaleDateString()}
        </span>
      </div>

      <h4 className="text-sm font-medium text-gray-800 mb-1">{item.title}</h4>
      {item.details && <p className="text-xs text-gray-500 mb-2 line-clamp-2">{item.details}</p>}

      <div className="flex gap-2 flex-wrap text-xs text-gray-500 mb-3">
        {item.person && <span className="bg-gray-50 px-2 py-0.5 rounded">{item.person}</span>}
        {item.category && <span className="bg-gray-50 px-2 py-0.5 rounded">{item.category}</span>}
        {item.tags.map((tag) => (
          <span key={tag} className="bg-blue-50 text-blue-600 px-2 py-0.5 rounded">#{tag}</span>
        ))}
      </div>

      <div className="flex gap-1.5 flex-wrap">
        <button onClick={() => setEditing(true)} className="px-2.5 py-1 bg-gray-100 text-gray-600 text-xs rounded hover:bg-gray-200">Edit</button>
        {item.status !== "done" && (
          <button onClick={() => handleStatusChange("done")} className="px-2.5 py-1 bg-emerald-50 text-emerald-700 text-xs rounded hover:bg-emerald-100">Mark Done</button>
        )}
        {item.status !== "today" && (
          <button onClick={() => handleStatusChange("today")} className="px-2.5 py-1 bg-indigo-50 text-indigo-600 text-xs rounded hover:bg-indigo-100">Today</button>
        )}
        {item.status !== "later" && (
          <button onClick={() => handleStatusChange("later")} className="px-2.5 py-1 bg-slate-50 text-slate-600 text-xs rounded hover:bg-slate-100">Later</button>
        )}
        <button onClick={handleMarkReviewed} className="px-2.5 py-1 bg-gray-50 text-gray-500 text-xs rounded hover:bg-gray-100">Reviewed</button>
        <button onClick={handleDelete} className="px-2.5 py-1 bg-red-50 text-red-600 text-xs rounded hover:bg-red-100">Delete</button>
      </div>
    </div>
  );
}
