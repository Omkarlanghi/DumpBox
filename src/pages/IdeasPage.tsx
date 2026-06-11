import ItemListView from "../components/ItemListView";

export default function IdeasPage() {
  return (
    <ItemListView
      title="Ideas"
      filter={{ type: ["idea"] }}
      emptyTitle="No ideas yet"
      emptyDescription="Your ideas will appear here."
    />
  );
}
