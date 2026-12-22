import { UserButton } from "@clerk/nextjs";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import type { ReactNode, Ref } from "react";

import { Button } from "@/components/ui/button";

interface EditorNavbarProps {
  sidebarId: string;
  isSidebarOpen: boolean;
  onSidebarToggle: () => void;
  sidebarToggleRef: Ref<HTMLButtonElement>;
  projectName?: string;
  actions?: ReactNode;
  showUserButton?: boolean;
}

export function EditorNavbar({
  sidebarId,
  isSidebarOpen,
  onSidebarToggle,
  sidebarToggleRef,
  projectName,
  actions,
  showUserButton = true,
}: EditorNavbarProps) {
  const SidebarIcon = isSidebarOpen ? PanelLeftClose : PanelLeftOpen;

  return (
    <header className="grid h-14 shrink-0 grid-cols-[1fr_minmax(0,auto)_1fr] items-center gap-2 border-b border-surface-border bg-surface px-3 sm:px-4">
      <div className="flex items-center">
        <Button
          ref={sidebarToggleRef}
          type="button"
          variant="ghost"
          size="icon"
          aria-label={isSidebarOpen ? "Close projects sidebar" : "Open projects sidebar"}
          aria-expanded={isSidebarOpen}
          aria-controls={sidebarId}
          onClick={onSidebarToggle}
        >
          <SidebarIcon aria-hidden="true" />
        </Button>
      </div>
      {projectName ? (
        <h1 className="truncate text-sm font-semibold text-copy-primary" title={projectName}>
          {projectName}
        </h1>
      ) : (
        <div className="text-sm font-semibold text-copy-primary">Archflow</div>
      )}
      <div className="flex items-center justify-end gap-2">
        {actions}
        {showUserButton && <UserButton />}
      </div>
    </header>
  );
}
