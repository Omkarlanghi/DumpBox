import EmptyState from "../components/EmptyState";

export default function NotesPage() {
  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Notes</h2>
      <EmptyState title="No notes yet" description="Notes and learning items will appear here." />
    </div>
  );
}
