export type Page =
  | "dashboard"
  | "capture"
  | "today"
  | "waiting"
  | "later"
  | "notes"
  | "ideas"
  | "done"
  | "search"
  | "settings";

interface SidebarProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
}

const navItems: { page: Page; label: string }[] = [
  { page: "dashboard", label: "Dashboard" },
  { page: "capture", label: "Capture" },
  { page: "today", label: "Today" },
  { page: "waiting", label: "Waiting" },
  { page: "later", label: "Later" },
  { page: "notes", label: "Notes" },
  { page: "ideas", label: "Ideas" },
  { page: "done", label: "Done" },
  { page: "search", label: "Search" },
  { page: "settings", label: "Settings" },
];

export default function Sidebar({ currentPage, onNavigate }: SidebarProps) {
  return (
    <aside className="w-56 bg-gray-50 border-r border-gray-200 flex flex-col shrink-0">
      <div className="px-5 py-4 border-b border-gray-200">
        <h1 className="text-lg font-bold text-gray-800">DumpBox</h1>
      </div>
      <nav className="flex-1 overflow-y-auto py-2">
        {navItems.map(({ page, label }) => (
          <button
            key={page}
            onClick={() => onNavigate(page)}
            className={`w-full text-left px-5 py-2 text-sm transition-colors ${
              currentPage === page
                ? "bg-blue-50 text-blue-700 font-medium border-r-2 border-blue-600"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            {label}
          </button>
        ))}
      </nav>
    </aside>
  );
}
