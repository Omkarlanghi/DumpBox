import EmptyState from "../components/EmptyState";

export default function SettingsPage() {
  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Settings</h2>
      <EmptyState title="Settings" description="Ollama config, export, and import will live here." />
    </div>
  );
}
