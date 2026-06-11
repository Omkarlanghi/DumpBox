import ItemListView from "../components/ItemListView";

export default function NotesPage() {
  return (
    <ItemListView
      title="Notes"
      filter={{ type: ["note", "learning"] }}
      emptyTitle="No notes yet"
      emptyDescription="Notes and learning items will appear here."
    />
  );
}
