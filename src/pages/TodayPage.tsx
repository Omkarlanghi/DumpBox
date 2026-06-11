import ItemListView from "../components/ItemListView";

export default function TodayPage() {
  return (
    <ItemListView
      title="Today"
      filter={{ status: "today" }}
      emptyTitle="Nothing for today"
      emptyDescription="Items marked as today will appear here."
    />
  );
}
