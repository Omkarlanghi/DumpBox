import type { ReactNode } from "react";
import Sidebar from "./Sidebar";
import type { Page } from "./Sidebar";
import FloatingCaptureButton from "../components/FloatingCaptureButton";
import NudgeSystem from "../components/NudgeSystem";

interface AppLayoutProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
  children: ReactNode;
}

export default function AppLayout({ currentPage, onNavigate, children }: AppLayoutProps) {
  return (
    <div className="flex h-screen bg-white">
      <Sidebar currentPage={currentPage} onNavigate={onNavigate} />
      <main className="flex-1 overflow-y-auto p-8">
        {children}
      </main>
      <NudgeSystem />
      <FloatingCaptureButton onNavigate={(p) => onNavigate(p as Page)} />
    </div>
  );
}
