import { useState } from "react";
import SearchBox from "../components/SearchBox";
import { searchItems } from "../db/itemRepository";
import type { DumpBoxItem } from "../types/item";
import ListItemCard from "../components/ListItemCard";

const groupLabels: Record<string, string> = {
  task: "Tasks",
  bug: "Bugs",
  follow_up: "Follow-ups",
  note: "Notes",
  idea: "Ideas",
  learning: "Learning",
  reminder: "Reminders",
};

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<DumpBoxItem[]>([]);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (q: string) => {
    setQuery(q);
    if (!q.trim()) {
      setResults([]);
      setSearched(false);
      return;
    }
    const items = await searchItems(q);
    setResults(items);
    setSearched(true);
  };

  const groups = new Map<string, DumpBoxItem[]>();
  for (const item of results) {
    const key = groupLabels[item.type] || "Other";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(item);
  }

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Search</h2>

      <div className="mb-6">
        <SearchBox onSearch={handleSearch} placeholder="Ask anything about your memory..." />
      </div>

      {searched && results.length === 0 && (
        <p className="text-sm text-gray-400">No results found for "{query}".</p>
      )}

      {results.length > 0 && (
        <div className="space-y-6">
          {Array.from(groups.entries()).map(([label, items]) => (
            <div key={label}>
              <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3">
                {label} ({items.length})
              </h3>
              <div className="space-y-3">
                {items.map((item) => (
                  <ListItemCard key={item.id} item={item} onUpdate={() => handleSearch(query)} />
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
