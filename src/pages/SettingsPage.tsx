import { useEffect, useRef, useState } from "react";
import { db } from "../db/db";
import ConfirmDialog from "../components/ConfirmDialog";
import { exportAllData, importReplace, importMerge, clearAllData } from "../db/backupRepository";
import { downloadFile, readFileAsText } from "../utils/exportFile";
import type { DumpBoxSettings } from "../types/item";

const DEFAULT_SETTINGS: DumpBoxSettings = {
  id: "settings",
  ollamaBaseUrl: "http://localhost:11434",
  ollamaModel: "qwen3:4b",
  dailyReviewEnabled: true,
  dailyReviewHour: 9,
  forgottenAfterDays: 7,
  waitingNudgeAfterDays: 3,
};

export default function SettingsPage() {
  const [status, setStatus] = useState<string | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [confirmImportReplace, setConfirmImportReplace] = useState(false);
  const [settings, setSettings] = useState<DumpBoxSettings>(DEFAULT_SETTINGS);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    db.settings.get("settings").then((s) => {
      if (s) setSettings(s);
    });
  }, []);

  const saveSettings = async () => {
    await db.settings.put(settings);
    setStatus("Settings saved.");
  };

  const handleExport = async () => {
    try {
      const data = await exportAllData();
      const filename = `dumpbox-backup-${new Date().toISOString().slice(0, 10)}.json`;
      downloadFile(JSON.stringify(data, null, 2), filename);
      setStatus("Exported successfully.");
    } catch {
      setStatus("Export failed.");
    }
  };

  const handleImportClick = (mode: "replace" | "merge") => {
    if (mode === "replace") {
      setConfirmImportReplace(true);
    } else {
      triggerFileInput("merge");
    }
  };

  const triggerFileInput = (mode: "replace" | "merge") => {
    if (!fileInputRef.current) {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = ".json";
      input.style.display = "none";
      input.onchange = async () => {
        const file = input.files?.[0];
        if (!file) return;
        await doImport(file, mode);
      };
      document.body.appendChild(input);
      fileInputRef.current = input;
    } else {
      fileInputRef.current.onchange = async () => {
        const file = fileInputRef.current?.files?.[0];
        if (!file) return;
        await doImport(file, mode);
      };
    }
    fileInputRef.current.click();
  };

  const doImport = async (file: File, mode: "replace" | "merge") => {
    try {
      const text = await readFileAsText(file);
      const data = JSON.parse(text);
      if (!data.version || !Array.isArray(data.items)) {
        setStatus("Invalid backup file.");
        return;
      }
      if (mode === "replace") {
        await importReplace(data);
      } else {
        await importMerge(data);
      }
      setStatus("Import successful.");
    } catch {
      setStatus("Import failed. Invalid file.");
    }
  };

  const handleClear = async () => {
    await clearAllData();
    setConfirmClear(false);
    setStatus("All data cleared.");
  };

  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Settings</h2>

      {status && (
        <div className="mb-4 px-4 py-2 bg-blue-50 text-blue-700 text-sm rounded-lg">
          {status}
          <button onClick={() => setStatus(null)} className="ml-2 text-blue-500 hover:text-blue-700">✕</button>
        </div>
      )}

      <div className="space-y-4 max-w-md">
        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">AI (Ollama)</h3>
          <div className="space-y-3">
            <div>
              <label className="block text-xs text-gray-500 mb-1">Base URL</label>
              <input
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
                value={settings.ollamaBaseUrl}
                onChange={(e) => setSettings({ ...settings, ollamaBaseUrl: e.target.value })}
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Model</label>
              <input
                className="w-full border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-blue-400"
                value={settings.ollamaModel}
                onChange={(e) => setSettings({ ...settings, ollamaModel: e.target.value })}
              />
            </div>
            <button onClick={saveSettings} className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700">
              Save Settings
            </button>
          </div>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Backup</h3>
          <button onClick={handleExport} className="px-4 py-2 bg-blue-600 text-white text-sm rounded-lg hover:bg-blue-700">
            Export Data
          </button>
        </div>

        <div className="bg-white border border-gray-200 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">Restore</h3>
          <div className="flex gap-2">
            <button onClick={() => handleImportClick("replace")} className="px-4 py-2 bg-amber-600 text-white text-sm rounded-lg hover:bg-amber-700">
              Import (Replace)
            </button>
            <button onClick={() => handleImportClick("merge")} className="px-4 py-2 bg-green-600 text-white text-sm rounded-lg hover:bg-green-700">
              Import (Merge)
            </button>
          </div>
        </div>

        <div className="bg-white border border-red-200 rounded-lg p-4">
          <h3 className="text-sm font-semibold text-red-700 mb-3">Danger Zone</h3>
          <button onClick={() => setConfirmClear(true)} className="px-4 py-2 bg-red-600 text-white text-sm rounded-lg hover:bg-red-700">
            Clear All Data
          </button>
        </div>
      </div>

      {confirmImportReplace && (
        <ConfirmDialog
          title="Import (Replace)"
          message="This will replace ALL existing data with the imported backup. This cannot be undone."
          confirmLabel="Import"
          confirmWord="IMPORT"
          onConfirm={() => {
            setConfirmImportReplace(false);
            triggerFileInput("replace");
          }}
          onCancel={() => setConfirmImportReplace(false)}
        />
      )}

      {confirmClear && (
        <ConfirmDialog
          title="Clear All Data"
          message="This will permanently delete all items, settings, and attachments. This cannot be undone."
          confirmLabel="DELETE"
          confirmWord="DELETE"
          onConfirm={handleClear}
          onCancel={() => setConfirmClear(false)}
        />
      )}
    </div>
  );
}
