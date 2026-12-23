import { Pencil, Plus, Trash2, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef } from "react";

import type { ProjectLists, ProjectSummary } from "@/lib/projects";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

interface ProjectSidebarProps extends ProjectLists {
  id: string;
  isOpen: boolean;
  onClose: () => void;
  activeProjectId?: string;
  onCreate: (trigger: HTMLButtonElement) => void;
  onProjectAction: (type: "rename" | "delete", project: ProjectSummary, trigger: HTMLButtonElement) => void;
}

export function ProjectSidebar({
  id, isOpen, onClose, ownedProjects, sharedProjects, activeProjectId, onCreate, onProjectAction,
}: ProjectSidebarProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const titleId = `${id}-title`;

  function projectLink(project: ProjectSummary) {
    return (
      <Link
        href={`/editor/${encodeURIComponent(project.id)}`}
        prefetch={false}
        aria-current={activeProjectId === project.id ? "page" : undefined}
        className="block min-w-0 flex-1 break-words rounded-lg px-2 py-1.5 text-sm font-semibold text-copy-primary hover:bg-ai/10 hover:text-ai-text aria-[current=page]:bg-accent-dim aria-[current=page]:text-brand"
        onClick={onClose}
      >
        {project.name}
      </Link>
    );
  }

  useEffect(() => {
    if (isOpen) {
      closeButtonRef.current?.focus();
    }
  }, [isOpen]);

  return (
    <aside
      id={id}
      aria-labelledby={titleId}
      inert={!isOpen}
      onKeyDown={(event) => {
        if (event.key === "Escape") {
          event.stopPropagation();
          onClose();
        }
      }}
      className={cn(
        "glass-panel absolute inset-y-3 left-3 z-10 flex w-80 max-w-[calc(100%-2.5rem)] flex-col rounded-3xl border border-surface-border transition-[translate,opacity,visibility] duration-250 ease-out motion-reduce:transition-none",
        !isOpen && "invisible -translate-x-[calc(100%+1rem)] opacity-0",
      )}
    >
      <div className="flex shrink-0 items-center justify-between gap-3 p-4">
        <h2 id={titleId} className="text-xl font-black tracking-tight text-copy-primary">
          Projects
        </h2>
        <Button
          ref={closeButtonRef}
          type="button"
          variant="ghost"
          size="icon"
          aria-label="Close projects sidebar"
          onClick={onClose}
        >
          <X aria-hidden="true" />
        </Button>
      </div>

      <Tabs
        defaultValue={sharedProjects.some((project) => project.id === activeProjectId) ? "shared" : "mine"}
        className="min-h-0 flex-1 px-4"
      >
        <TabsList aria-label="Project lists" className="w-full shrink-0 bg-base/55 font-heading font-extrabold">
          <TabsTrigger value="mine">My Projects</TabsTrigger>
          <TabsTrigger value="shared">Shared</TabsTrigger>
        </TabsList>
        <TabsContent value="mine" className="min-h-0 overflow-y-auto py-3">
          {ownedProjects.length === 0 ? (
            <p className="py-3 text-center text-copy-muted">No projects yet.</p>
          ) : (
            <ul className="space-y-1">
              {ownedProjects.map((project) => (
                <li key={project.id} className="flex items-center gap-2 rounded-xl px-2 py-1">
                  {projectLink(project)}
                  <div className="flex shrink-0">
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="ghost"
                      aria-label={`Rename ${project.name}`}
                      onClick={(event) => onProjectAction("rename", project, event.currentTarget)}
                    >
                      <Pencil aria-hidden="true" />
                    </Button>
                    <Button
                      type="button"
                      size="icon-sm"
                      variant="ghost"
                      aria-label={`Delete ${project.name}`}
                      onClick={(event) => onProjectAction("delete", project, event.currentTarget)}
                    >
                      <Trash2 aria-hidden="true" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </TabsContent>
        <TabsContent value="shared" className="min-h-0 overflow-y-auto py-3">
          {sharedProjects.length === 0 ? (
            <p className="py-3 text-center text-copy-muted">No shared projects yet.</p>
          ) : (
            <ul className="space-y-1">
              {sharedProjects.map((project) => (
                <li key={project.id} className="break-words rounded-xl px-2 py-2 text-copy-primary">
                  {projectLink(project)}
                </li>
              ))}
            </ul>
          )}
        </TabsContent>
      </Tabs>

      <div className="shrink-0 border-t border-surface-border p-4">
        <Button type="button" className="lift-button h-10 w-full rounded-xl" onClick={(event) => onCreate(event.currentTarget)}>
          <Plus aria-hidden="true" data-icon="inline-start" />
          New Project
        </Button>
      </div>
    </aside>
  );
}
