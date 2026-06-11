import EmptyState from "../components/EmptyState";

export default function DonePage() {
  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Done</h2>
      <EmptyState title="Nothing done yet" description="Completed items will appear here." />
    </div>
  );
}
