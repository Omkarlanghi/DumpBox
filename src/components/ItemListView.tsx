import { useCallback, useEffect, useState } from "react";
import { getAllItems } from "../db/itemRepository";
import type { DumpBoxItem, ItemStatus, ItemType } from "../types/item";
import ListItemCard from "./ListItemCard";
import EmptyState from "./EmptyState";

interface ItemListViewProps {
  title: string;
  filter: {
    status?: ItemStatus;
    type?: ItemType[];
  };
  emptyTitle: string;
  emptyDescription: string;
}

export default function ItemListView({ title, filter, emptyTitle, emptyDescription }: ItemListViewProps) {
  const [items, setItems] = useState<DumpBoxItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    getAllItems().then((all) => {
      if (cancelled) return;
      let filtered = all;
      if (filter.status) {
        filtered = filtered.filter((i) => i.status === filter.status);
      }
      if (filter.type) {
        filtered = filtered.filter((i) => filter.type!.includes(i.type));
      }
      filtered.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
      setItems(filtered);
      setLoading(false);
    });
    return () => { cancelled = true; };
  }, [filter.status, filter.type]);

  const refresh = useCallback(async () => {
    const all = await getAllItems();
    let filtered = all;
    if (filter.status) {
      filtered = filtered.filter((i) => i.status === filter.status);
    }
    if (filter.type) {
      filtered = filtered.filter((i) => filter.type!.includes(i.type));
    }
    filtered.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    setItems(filtered);
  }, [filter.status, filter.type]);

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">{title}</h2>
      {loading ? (
        <p className="text-sm text-gray-400">Loading...</p>
      ) : items.length === 0 ? (
        <EmptyState title={emptyTitle} description={emptyDescription} />
      ) : (
        <div className="space-y-3">
          {items.map((item) => (
            <ListItemCard key={item.id} item={item} onUpdate={refresh} />
          ))}
        </div>
      )}
    </div>
  );
}
