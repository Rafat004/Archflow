"use client";

import { useId, useRef, useState, type ReactNode } from "react";

import { EditorHome } from "@/components/editor/editor-home";
import { EditorNavbar } from "@/components/editor/editor-navbar";
import { ProjectDialogs } from "@/components/editor/project-dialogs";
import { ProjectSidebar } from "@/components/editor/project-sidebar";
import { useProjectActions } from "@/hooks/use-project-actions";

import type { ProjectLists } from "@/lib/projects";

interface EditorShellProps extends ProjectLists {
  children?: ReactNode;
  activeProjectId?: string;
}

export function EditorShell({ children, activeProjectId, ownedProjects, sharedProjects }: EditorShellProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const sidebarId = useId();
  const sidebarToggleRef = useRef<HTMLButtonElement>(null);
  const actions = useProjectActions(activeProjectId);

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
        {isSidebarOpen && (
          <button
            type="button"
            tabIndex={-1}
            aria-label="Dismiss projects sidebar"
            className="absolute inset-0 z-0 bg-base/75 md:hidden"
            onClick={closeSidebar}
          />
        )}
        <ProjectSidebar
          id={sidebarId}
          isOpen={isSidebarOpen}
          onClose={closeSidebar}
          ownedProjects={ownedProjects}
          sharedProjects={sharedProjects}
          activeProjectId={activeProjectId}
          onCreate={actions.openCreate}
          onProjectAction={actions.openProjectAction}
        />
        <main className="h-full overflow-y-auto">
          {children ?? <EditorHome onCreate={actions.openCreate} />}
        </main>
      </div>
      <ProjectDialogs
        controller={actions}
        focusFallback={() => sidebarToggleRef.current?.focus()}
      />
    </div>
  );
}
