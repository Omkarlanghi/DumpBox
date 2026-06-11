import ItemListView from "../components/ItemListView";

export default function LaterPage() {
  return (
    <ItemListView
      title="Later"
      filter={{ status: "later" }}
      emptyTitle="Nothing later"
      emptyDescription="Items deferred to later will appear here."
    />
  );
}
