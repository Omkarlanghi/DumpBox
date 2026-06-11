import EmptyState from "../components/EmptyState";

export default function IdeasPage() {
  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Ideas</h2>
      <EmptyState title="No ideas yet" description="Your ideas will appear here." />
    </div>
  );
}
