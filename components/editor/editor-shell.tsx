"use client";

import { PanelRightClose, PanelRightOpen } from "lucide-react";
import { useId, useRef, useState, type ReactNode } from "react";

import { EditorHome } from "@/components/editor/editor-home";
import { EditorNavbar } from "@/components/editor/editor-navbar";
import { ProjectDialogs } from "@/components/editor/project-dialogs";
import { ProjectSidebar } from "@/components/editor/project-sidebar";
import { ShareDialog } from "@/components/editor/share-dialog";
import { Button } from "@/components/ui/button";
import { useProjectActions } from "@/hooks/use-project-actions";
import type { ProjectLists, ProjectSummary } from "@/lib/projects";

interface EditorShellProps extends ProjectLists {
  children?: ReactNode;
  project?: ProjectSummary;
}

export function EditorShell({ children, project, ownedProjects, sharedProjects }: EditorShellProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isAiSidebarOpen, setIsAiSidebarOpen] = useState(false);
  const sidebarId = useId();
  const aiSidebarId = useId();
  const sidebarToggleRef = useRef<HTMLButtonElement>(null);
  const actions = useProjectActions(project?.id);
  const AiSidebarIcon = isAiSidebarOpen ? PanelRightClose : PanelRightOpen;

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
        projectName={project?.name}
        actions={project && (
          <>
            <ShareDialog key={project.id} projectId={project.id} />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              aria-label={isAiSidebarOpen ? "Close AI sidebar" : "Open AI sidebar"}
              aria-expanded={isAiSidebarOpen}
              aria-controls={aiSidebarId}
              onClick={() => setIsAiSidebarOpen((open) => !open)}
            >
              <AiSidebarIcon aria-hidden="true" />
              AI
            </Button>
          </>
        )}
      />
      <div className="relative isolate flex min-h-0 flex-1 overflow-hidden">
        {isSidebarOpen && (
          <button
            type="button"
            tabIndex={-1}
            aria-label="Dismiss projects sidebar"
            className="absolute inset-0 z-[1] bg-base/75 md:hidden"
            onClick={closeSidebar}
          />
        )}
        <ProjectSidebar
          id={sidebarId}
          isOpen={isSidebarOpen}
          onClose={closeSidebar}
          ownedProjects={ownedProjects}
          sharedProjects={sharedProjects}
          activeProjectId={project?.id}
          onCreate={actions.openCreate}
          onProjectAction={actions.openProjectAction}
        />
        <main className="min-w-0 flex-1 overflow-y-auto">
          {children ?? <EditorHome onCreate={actions.openCreate} />}
        </main>
        {project && (
          <aside
            id={aiSidebarId}
            aria-labelledby={`${aiSidebarId}-title`}
            hidden={!isAiSidebarOpen}
            className="w-[min(45%,20rem)] shrink-0 overflow-y-auto border-l border-surface-border bg-surface p-4"
          >
            <h2 id={`${aiSidebarId}-title`} className="text-sm font-semibold text-copy-primary">
              AI Chat
            </h2>
            <p className="mt-2 text-sm text-copy-secondary">AI chat will appear here.</p>
          </aside>
        )}
      </div>
      <ProjectDialogs
        controller={actions}
        focusFallback={() => sidebarToggleRef.current?.focus()}
      />
    </div>
  );
}
