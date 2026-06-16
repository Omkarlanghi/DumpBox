import { useEffect, useState } from "react";
import ItemCard from "../components/ItemCard";
import { getAllItems } from "../db/itemRepository";
import { db } from "../db/db";
import { aiOrganize, type OrganizeResult } from "../ai/aiOrganize";
import { mockParser } from "../ai/mockParser";
import { findDuplicates } from "../utils/duplicate";
import { checkDbHealth, writeItemWithFallback } from "../utils/dbHealth";
import type { DumpBoxItem } from "../types/item";
import type { DuplicateWarning } from "../utils/duplicate";

const DEFAULT_OLLAMA_URL = "http://localhost:11434";
const DEFAULT_OLLAMA_MODEL = "qwen3:4b";

export default function CapturePage() {
  const [input, setInput] = useState("");
  const [previews, setPreviews] = useState<DumpBoxItem[]>([]);
  const [saving, setSaving] = useState(false);
  const [organizing, setOrganizing] = useState(false);
  const [usedAi, setUsedAi] = useState(false);
  const [ollamaUrl, setOllamaUrl] = useState(DEFAULT_OLLAMA_URL);
  const [ollamaModel, setOllamaModel] = useState(DEFAULT_OLLAMA_MODEL);
  const [duplicates, setDuplicates] = useState<DuplicateWarning[]>([]);
  const [saveError, setSaveError] = useState<string | null>(null);

  useEffect(() => {
    db.settings.get("settings").then((s) => {
      if (s) {
        setOllamaUrl(s.ollamaBaseUrl);
        setOllamaModel(s.ollamaModel);
      }
    });
  }, []);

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
      const msg = e instanceof Error ? e.message : String(e);
      console.warn("Organize fallback:", msg);
      const fallback = mockParser(input);
      setPreviews(fallback);
      setUsedAi(false);
    }
    setOrganizing(false);
  };

  const handleItemChange = (index: number, item: DumpBoxItem) => {
    const next = [...previews];
    next[index] = item;
    setPreviews(next);
  };

  const handleRemove = (index: number) => {
    setPreviews(previews.filter((_, i) => i !== index));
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
    } catch (e) {
      console.error("Save failed:", e);
      alert("Failed to save items.");
    }
    setSaving(false);
  };

  const handleQuickSave = async () => {
    if (!input.trim()) return;
    setSaveError(null);
    setSaving(true);
    try {
      const result = await aiOrganize(input, ollamaUrl, ollamaModel);
      for (const item of result.items) {
        await Promise.race([
          writeItemWithFallback(item),
          new Promise((_, reject) => setTimeout(() => reject(new Error("Timed out after 6s")), 6000)),
        ]);
      }
      setInput("");
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      console.error("Quick save error:", msg);
      setSaveError(msg);
    }
    setSaving(false);
  };

  const handleTestDb = async () => {
    const r = await checkDbHealth();
    setSaveError("Test: " + r.message);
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
          onChange={(e) => { setInput(e.target.value); setSaveError(null); }}
        />
        {saveError && (
          <p className="mt-2 text-xs text-red-600">{saveError}</p>
        )}
        <div className="flex gap-2 mt-2">
          <button
            onClick={handleOrganize}
            disabled={!input.trim() || organizing}
            className="px-4 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {organizing ? "Organizing..." : "Organize"}
          </button>
          <button
            onClick={handleQuickSave}
            disabled={!input.trim() || saving}
            className="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 disabled:opacity-40 disabled:cursor-not-allowed"
          >
            {saving ? "Saving..." : "Quick Save"}
          </button>
          <button
            onClick={handleTestDb}
            className="px-4 py-2 bg-gray-100 text-gray-600 text-sm font-medium rounded-lg hover:bg-gray-200"
          >
            Test DB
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
          <div className="flex items-center gap-2 mb-3">
            <h3 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
              Preview ({previews.length})
            </h3>
            <span className={`text-xs font-medium px-2 py-0.5 rounded ${usedAi ? "bg-purple-100 text-purple-700" : "bg-gray-100 text-gray-500"}`}>
              {usedAi ? "AI" : "Mock"}
            </span>
          </div>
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
          {duplicates.length > 0 && (
            <div className="mb-3 p-3 bg-amber-50 border border-amber-200 rounded-lg">
              <p className="text-sm font-medium text-amber-800 mb-1">
                {duplicates.length} similar item{duplicates.length > 1 ? "s" : ""} already {duplicates.length > 1 ? "exist" : "exists"}
              </p>
              <ul className="text-xs text-amber-700 space-y-1 mb-2">
                {duplicates.map((d, i) => (
                  <li key={i}>
                    "{d.newItem.title}" → similar to "{d.existingItem.title}"
                  </li>
                ))}
              </ul>
              <div className="flex gap-2">
                <button
                  onClick={() => handleSaveAll(true)}
                  className="px-3 py-1 bg-amber-600 text-white text-xs rounded hover:bg-amber-700"
                >
                  Save Anyway
                </button>
                <button
                  onClick={() => setDuplicates([])}
                  className="px-3 py-1 bg-white text-amber-700 text-xs border border-amber-300 rounded hover:bg-amber-50"
                >
                  Review
                </button>
              </div>
            </div>
          )}
          <div className="flex gap-2">
            <button
              onClick={() => handleSaveAll()}
              disabled={saving}
              className="px-6 py-2 bg-green-600 text-white text-sm font-medium rounded-lg hover:bg-green-700 disabled:opacity-40"
            >
              {saving ? "Saving..." : `Save All (${previews.length})`}
            </button>
            <button
              onClick={() => { setPreviews([]); setDuplicates([]); }}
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
