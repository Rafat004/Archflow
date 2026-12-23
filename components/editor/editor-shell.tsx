"use client";

import { LiveblocksProvider, RoomProvider } from "@liveblocks/react";
import { PanelRightClose, Sparkles } from "lucide-react";
import { useId, useRef, useState, type ReactNode } from "react";

import { EditorHome } from "@/components/editor/editor-home";
import { AiSidebar } from "@/components/editor/ai-sidebar";
import { CanvasSaveSlot } from "@/components/editor/canvas-save-button";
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
  const [saveSlot, setSaveSlot] = useState<HTMLDivElement | null>(null);
  const sidebarId = useId();
  const aiSidebarId = useId();
  const sidebarToggleRef = useRef<HTMLButtonElement>(null);
  const aiToggleRef = useRef<HTMLButtonElement>(null);
  const actions = useProjectActions(project?.id);
  const AiSidebarIcon = isAiSidebarOpen ? PanelRightClose : Sparkles;

  function closeSidebar() {
    setIsSidebarOpen(false);
    sidebarToggleRef.current?.focus();
  }

  const workspace = (
    <>
      <main className="min-w-0 flex-1 overflow-y-auto">
        <CanvasSaveSlot.Provider value={saveSlot}>
          {children ?? <EditorHome ownedProjects={ownedProjects} sharedProjects={sharedProjects} onCreate={actions.openCreate} />}
        </CanvasSaveSlot.Provider>
      </main>
      {project && <AiSidebar id={aiSidebarId} open={isAiSidebarOpen} onClose={() => {
        setIsAiSidebarOpen(false);
        aiToggleRef.current?.focus();
      }} />}
    </>
  );

  return (
    <div className="studio-backdrop flex h-dvh flex-col">
      <EditorNavbar
        sidebarId={sidebarId}
        isSidebarOpen={isSidebarOpen}
        onSidebarToggle={() => setIsSidebarOpen((open) => !open)}
        sidebarToggleRef={sidebarToggleRef}
        projectName={project?.name}
        showUserButton={!project}
        actions={project && (
          <>
            <div ref={setSaveSlot} className="empty:hidden" />
            <ShareDialog key={project.id} projectId={project.id} />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="lift-button lift-button-ai h-8 rounded-xl sm:h-9 sm:px-3"
              aria-label={isAiSidebarOpen ? "Close AI sidebar" : "Open AI sidebar"}
              ref={aiToggleRef}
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
        {project ? (
          <LiveblocksProvider authEndpoint="/api/liveblocks-auth">
            <RoomProvider key={project.id} id={project.id} initialPresence={{ cursor: null, thinking: false }}>
              {workspace}
            </RoomProvider>
          </LiveblocksProvider>
        ) : workspace}
      </div>
      <ProjectDialogs
        controller={actions}
        focusFallback={() => sidebarToggleRef.current?.focus()}
      />
    </div>
  );
}
