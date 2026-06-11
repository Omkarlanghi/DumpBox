import ItemListView from "../components/ItemListView";

export default function DonePage() {
  return (
    <ItemListView
      title="Done"
      filter={{ status: "done" }}
      emptyTitle="Nothing done yet"
      emptyDescription="Completed items will appear here."
    />
  );
}
