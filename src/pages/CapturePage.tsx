import { useState } from "react";
import ItemCard from "../components/ItemCard";
import { mockParser } from "../ai/mockParser";
import { createItem } from "../db/itemRepository";
import type { DumpBoxItem } from "../types/item";

export default function CapturePage() {
  const [input, setInput] = useState("");
  const [previews, setPreviews] = useState<DumpBoxItem[]>([]);
  const [saving, setSaving] = useState(false);

  const handleOrganize = () => {
    if (!input.trim()) return;
    const items = mockParser(input);
    setPreviews(items);
  };

  const handleItemChange = (index: number, item: DumpBoxItem) => {
    const next = [...previews];
    next[index] = item;
    setPreviews(next);
  };

  const handleRemove = (index: number) => {
    setPreviews(previews.filter((_, i) => i !== index));
  };

  const handleSaveAll = async () => {
    setSaving(true);
    for (const item of previews) {
      await createItem(item);
    }
    setInput("");
    setPreviews([]);
    setSaving(false);
  };

  const handleClear = () => {
    setInput("");
    setPreviews([]);
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Capture</h2>

      <div className="mb-6">
        <textarea
          className="w-full border border-gray-300 rounded-lg p-4 text-sm focus:outline-none focus:border-blue-400 resize-none"
          rows={6}
          placeholder="Dump anything… tasks, ideas, bugs, notes, follow-ups, reminders..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />
        <div className="flex gap-2 mt-2">
          <button
            onClick={handleOrganize}
            disabled={!input.trim()}
            className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Organize
          </button>
          <button
            onClick={handleClear}
            disabled={!input.trim() && previews.length === 0}
            className="px-4 py-2 bg-gray-100 text-gray-600 text-sm font-medium rounded-lg hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Clear
          </button>
        </div>
      </div>

      {previews.length > 0 && (
        <div>
          <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
            Preview ({previews.length})
          </h3>
          <div className="space-y-3 mb-4">
            {previews.map((item, i) => (
              <ItemCard
                key={i}
                item={item}
                onChange={(item) => handleItemChange(i, item)}
                onRemove={() => handleRemove(i)}
              />
            ))}
          </div>
          <div className="flex gap-2">
            <button
              onClick={handleSaveAll}
              disabled={saving}
              className="px-6 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 disabled:opacity-40"
            >
              {saving ? "Saving..." : `Save All (${previews.length})`}
            </button>
            <button
              onClick={() => setPreviews([])}
              className="px-4 py-2 bg-gray-100 text-gray-600 text-sm font-medium rounded-lg hover:bg-gray-200"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
