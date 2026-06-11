import EmptyState from "../components/EmptyState";

export default function SearchPage() {
  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Search</h2>
      <EmptyState title="Search your memory" description="Ask anything about your memory..." />
    </div>
  );
}
