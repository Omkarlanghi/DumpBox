import ItemListView from "../components/ItemListView";

export default function WaitingPage() {
  return (
    <ItemListView
      title="Waiting"
      filter={{ status: "waiting" }}
      emptyTitle="Nothing waiting"
      emptyDescription="Items you're waiting on will appear here."
    />
  );
}
