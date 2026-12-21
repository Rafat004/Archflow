"use client";

import { useId, useRef, useState, type ReactNode } from "react";

import { EditorNavbar } from "@/components/editor/editor-navbar";
import { ProjectSidebar } from "@/components/editor/project-sidebar";

export function EditorShell({ children }: { children: ReactNode }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const sidebarId = useId();
  const sidebarToggleRef = useRef<HTMLButtonElement>(null);

  function closeSidebar() {
    setIsSidebarOpen(false);
    sidebarToggleRef.current?.focus();
  }

  return (
    <div className="flex h-dvh flex-col">
      <EditorNavbar
        sidebarId={sidebarId}
        isSidebarOpen={isSidebarOpen}
        onSidebarToggle={() => setIsSidebarOpen((open) => !open)}
        sidebarToggleRef={sidebarToggleRef}
      />
      <div className="relative isolate min-h-0 flex-1 overflow-hidden">
        <ProjectSidebar id={sidebarId} isOpen={isSidebarOpen} onClose={closeSidebar} />
        <main className="h-full">{children}</main>
      </div>
    </div>
  );
}
