import { Plus, X } from "lucide-react";
import { useEffect, useRef } from "react";

import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { cn } from "@/lib/utils";

interface ProjectSidebarProps {
  id: string;
  isOpen: boolean;
  onClose: () => void;
}

export function ProjectSidebar({ id, isOpen, onClose }: ProjectSidebarProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const titleId = `${id}-title`;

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
        "absolute inset-y-0 left-0 z-10 flex w-80 max-w-full flex-col rounded-r-2xl border-r border-surface-border bg-surface transition-transform duration-200 ease-out motion-reduce:transition-none",
        !isOpen && "-translate-x-full",
      )}
    >
      <div className="flex shrink-0 items-center justify-between gap-3 p-4">
        <h2 id={titleId} className="text-sm font-semibold text-copy-primary">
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

      <Tabs defaultValue="mine" className="min-h-0 flex-1 px-4">
        <TabsList aria-label="Project lists" className="w-full shrink-0">
          <TabsTrigger value="mine">My Projects</TabsTrigger>
          <TabsTrigger value="shared">Shared</TabsTrigger>
        </TabsList>
        <TabsContent value="mine" className="overflow-y-auto py-6 text-center text-copy-muted">
          <p>No projects yet.</p>
        </TabsContent>
        <TabsContent value="shared" className="overflow-y-auto py-6 text-center text-copy-muted">
          <p>No shared projects yet.</p>
        </TabsContent>
      </Tabs>

      <div className="shrink-0 border-t border-surface-border p-4">
        <Button type="button" className="w-full" disabled>
          <Plus aria-hidden="true" data-icon="inline-start" />
          New Project
        </Button>
      </div>
    </aside>
  );
}
