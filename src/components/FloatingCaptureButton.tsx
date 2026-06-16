import { useState } from "react";
import { getAllItems } from "../db/itemRepository";
import { db } from "../db/db";
import { aiOrganize, type OrganizeResult } from "../ai/aiOrganize";
import { mockParser } from "../ai/mockParser";
import { findDuplicates } from "../utils/duplicate";
import { writeItemWithFallback } from "../utils/dbHealth";
import type { DumpBoxItem } from "../types/item";
import { useNudgeCount } from "../hooks/useNudgeCount";
import ItemCard from "./ItemCard";

interface FloatingCaptureButtonProps {
  onNavigate?: (page: string) => void;
}

const DEFAULT_OLLAMA_URL = "http://localhost:11434";
const DEFAULT_OLLAMA_MODEL = "qwen3:4b";

export default function FloatingCaptureButton({ onNavigate }: FloatingCaptureButtonProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [previews, setPreviews] = useState<DumpBoxItem[]>([]);
  const [organizing, setOrganizing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [usedAi, setUsedAi] = useState(false);
  const [duplicates, setDuplicates] = useState<{ newItem: DumpBoxItem; existingItem: DumpBoxItem }[]>([]);
  const [ollamaUrl, setOllamaUrl] = useState(DEFAULT_OLLAMA_URL);
  const [ollamaModel, setOllamaModel] = useState(DEFAULT_OLLAMA_MODEL);
  const [refreshKey, setRefreshKey] = useState(0);
  const nudgeCount = useNudgeCount(refreshKey);

  const handleOpen = () => {
    setInput("");
    setPreviews([]);
    setDuplicates([]);
    setOpen(true);
    db.settings.get("settings").then((s) => {
      if (s) {
        setOllamaUrl(s.ollamaBaseUrl);
        setOllamaModel(s.ollamaModel);
      }
    });
  };

  const handleOrganize = async () => {
    if (!input.trim()) return;
    setOrganizing(true);
    try {
      const result = await Promise.race([
        aiOrganize(input, ollamaUrl, ollamaModel),
        new Promise<OrganizeResult>((_, reject) => setTimeout(() => reject(new Error("AI timed out")), 20000)),
      ]);
      setPreviews(result.items);
      setUsedAi(result.usedAi);
    } catch (e) {
      console.warn("Organize fallback:", e);
      const fallback = mockParser(input);
      setPreviews(fallback);
      setUsedAi(false);
    }
    setOrganizing(false);
  };

  const handleSaveAll = async (skipDupCheck = false) => {
    setSaving(true);
    try {
      if (!skipDupCheck) {
        const existing = await getAllItems();
        const found = await findDuplicates(previews, existing);
        if (found.length > 0) {
          setSaving(false);
          setDuplicates(found);
          return;
        }
      }
      for (const item of previews) {
        await writeItemWithFallback(item);
      }
      setInput("");
      setPreviews([]);
      setDuplicates([]);
      setOpen(false);
      setRefreshKey((k) => k + 1);
    } catch (e) {
      console.error("Save failed:", e);
      alert("Failed to save items.");
    }
    setSaving(false);
  };

  const handleQuickSave = async () => {
    if (!input.trim()) return;
    setSaving(true);
    try {
      const result = await Promise.race([
        aiOrganize(input, ollamaUrl, ollamaModel),
        new Promise<OrganizeResult>((_, reject) => setTimeout(() => reject(new Error("AI timed out")), 20000)),
      ]);
      for (const item of result.items) {
        await Promise.race([
          writeItemWithFallback(item),
          new Promise((_, reject) => setTimeout(() => reject(new Error("Save timed out after 6s")), 6000)),
        ]);
      }
      setInput("");
      setOpen(false);
      setRefreshKey((k) => k + 1);
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      console.error("Quick save error:", msg);
      alert("Quick save failed: " + msg);
    }
    setSaving(false);
  };

  const handleItemChange = (index: number, item: DumpBoxItem) => {
    const next = [...previews];
    next[index] = item;
    setPreviews(next);
  };

  const handleRemove = (index: number) => {
    setPreviews(previews.filter((_, i) => i !== index));
  };

  const handleClose = () => {
    setOpen(false);
    setInput("");
    setPreviews([]);
    setDuplicates([]);
  };

  return (
    <>
      {open && (
        <div className="fixed inset-0 bg-black/40 z-40" onClick={handleClose} />
      )}

      <button
        onClick={handleOpen}
        className="fixed bottom-6 right-6 w-14 h-14 bg-blue-600 text-white rounded-full shadow-lg hover:bg-blue-700 z-30 flex items-center justify-center text-2xl"
      >
        +
        {nudgeCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs font-bold rounded-full min-w-[20px] h-5 flex items-center justify-center px-1">
            {nudgeCount}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed bottom-24 right-6 w-96 bg-white rounded-xl shadow-2xl border border-gray-200 z-50 max-h-[70vh] flex flex-col">
          <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
            <h3 className="text-sm font-semibold text-gray-700">Quick Capture</h3>
            <div className="flex gap-1">
              {onNavigate && (
                <>
                  <button onClick={() => { handleClose(); onNavigate("today"); }} className="px-2 py-1 text-xs text-indigo-600 hover:bg-indigo-50 rounded">Today</button>
                  <button onClick={() => { handleClose(); onNavigate("search"); }} className="px-2 py-1 text-xs text-indigo-600 hover:bg-indigo-50 rounded">Search</button>
                </>
              )}
              <button onClick={handleClose} className="text-gray-400 hover:text-gray-600 text-sm ml-2">✕</button>
            </div>
          </div>

          <div className="p-4 overflow-y-auto flex-1">
            {previews.length === 0 ? (
              <>
                <textarea
                  className="w-full border border-gray-300 rounded-lg p-3 text-sm focus:outline-none focus:border-blue-400 resize-none"
                  rows={4}
                  placeholder="Dump anything..."
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                />
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={handleOrganize}
                    disabled={!input.trim() || organizing}
                    className="flex-1 px-3 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700 disabled:opacity-40"
                  >
                    {organizing ? "..." : "Organize"}
                  </button>
                  <button
                    onClick={handleQuickSave}
                    disabled={!input.trim() || saving}
                    className="px-3 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 disabled:opacity-40"
                  >
                    {saving ? "..." : "Quick Save"}
                  </button>
                </div>
              </>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs text-gray-500">{previews.length} item{previews.length > 1 ? "s" : ""}</span>
                  <span className={`text-xs px-1.5 py-0.5 rounded ${usedAi ? "bg-purple-100 text-purple-700" : "bg-gray-100 text-gray-500"}`}>
                    {usedAi ? "AI" : "Mock"}
                  </span>
                </div>
                {duplicates.length > 0 && (
                  <div className="p-2 bg-amber-50 border border-amber-200 rounded text-xs text-amber-800 mb-2">
                    {duplicates.length} duplicate{duplicates.length > 1 ? "s" : ""} found
                    <div className="flex gap-2 mt-1">
                      <button onClick={() => handleSaveAll(true)} className="px-2 py-0.5 bg-amber-600 text-white rounded text-xs">Save Anyway</button>
                      <button onClick={() => setDuplicates([])} className="px-2 py-0.5 border border-amber-300 rounded text-xs">Review</button>
                    </div>
                  </div>
                )}
                <div className="space-y-2">
                  {previews.map((item, i) => (
                    <ItemCard
                      key={i}
                      item={item}
                      onChange={(changed) => handleItemChange(i, changed)}
                      onRemove={() => handleRemove(i)}
                    />
                  ))}
                </div>
                <div className="flex gap-2 mt-3">
                  <button
                    onClick={() => handleSaveAll()}
                    disabled={saving}
                    className="flex-1 px-3 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700 disabled:opacity-40"
                  >
                    {saving ? "..." : "Save"}
                  </button>
                  <button
                    onClick={() => { setPreviews([]); setInput(""); setDuplicates([]); }}
                    className="px-3 py-2 bg-gray-100 text-gray-600 text-sm rounded-lg hover:bg-gray-200"
                  >
                    Back
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
}
