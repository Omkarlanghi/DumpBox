import EmptyState from "../components/EmptyState";

export default function LaterPage() {
  return (
    <div>
      <h2 className="text-2xl font-bold text-gray-800 mb-6">Later</h2>
      <EmptyState title="Nothing later" description="Items deferred to later will appear here." />
    </div>
  );
}
