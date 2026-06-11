import EmptyState from "../components/EmptyState";

export default function TodayPage() {
  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Today</h2>
      <EmptyState title="Nothing for today" description="Items marked as today will appear here." />
    </div>
  );
}
