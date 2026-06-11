import EmptyState from "../components/EmptyState";

export default function WaitingPage() {
  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Waiting</h2>
      <EmptyState title="Nothing waiting" description="Items you're waiting on will appear here." />
    </div>
  );
}
