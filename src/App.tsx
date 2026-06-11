import { useState } from "react";
import AppLayout from "./app/AppLayout";
import type { Page } from "./app/Sidebar";
import DashboardPage from "./pages/DashboardPage";
import CapturePage from "./pages/CapturePage";
import TodayPage from "./pages/TodayPage";
import WaitingPage from "./pages/WaitingPage";
import LaterPage from "./pages/LaterPage";
import NotesPage from "./pages/NotesPage";
import IdeasPage from "./pages/IdeasPage";
import DonePage from "./pages/DonePage";
import SearchPage from "./pages/SearchPage";
import SettingsPage from "./pages/SettingsPage";

function App() {
  const [page, setPage] = useState<Page>("dashboard");

  const renderPage = () => {
    switch (page) {
      case "dashboard": return <DashboardPage />;
      case "capture": return <CapturePage />;
      case "today": return <TodayPage />;
      case "waiting": return <WaitingPage />;
      case "later": return <LaterPage />;
      case "notes": return <NotesPage />;
      case "ideas": return <IdeasPage />;
      case "done": return <DonePage />;
      case "search": return <SearchPage />;
      case "settings": return <SettingsPage />;
    }
  };

  return (
    <AppLayout currentPage={page} onNavigate={setPage}>
      {renderPage()}
    </AppLayout>
  );
}

export default App;
