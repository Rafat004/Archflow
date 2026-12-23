import { UserButton } from "@clerk/nextjs";
import { PanelLeftClose, PanelLeftOpen, Workflow } from "lucide-react";
import Link from "next/link";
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
    <header className="glass-panel relative z-20 grid h-14 shrink-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2 border-b border-surface-border px-2.5 sm:h-16 sm:grid-cols-[1fr_minmax(0,1fr)_1fr] sm:px-5">
      <div className="flex items-center gap-3">
        <Button
          ref={sidebarToggleRef}
          type="button"
          variant="ghost"
          size="icon"
          className="rounded-xl border border-surface-border bg-base/35 text-copy-secondary hover:text-brand"
          aria-label={isSidebarOpen ? "Close projects sidebar" : "Open projects sidebar"}
          aria-expanded={isSidebarOpen}
          aria-controls={sidebarId}
          onClick={onSidebarToggle}
        >
          <SidebarIcon aria-hidden="true" />
        </Button>
        {projectName && (
          <Link href="/editor" aria-label="Archflow home" className="hidden items-center gap-2 rounded-xl font-heading text-lg font-black tracking-tight text-copy-primary hover:text-brand sm:flex">
            <span className="grid size-8 place-items-center rounded-xl bg-brand text-background">
              <Workflow aria-hidden="true" className="size-4" strokeWidth={2.6} />
            </span>
            <span className="hidden md:inline">Archflow</span>
          </Link>
        )}
      </div>
      {projectName ? (
        <h1 className="truncate px-0.5 text-sm font-extrabold tracking-tight text-copy-primary sm:text-center sm:text-lg" title={projectName}>
          {projectName}
        </h1>
      ) : (
        <div className="flex items-center justify-center gap-2 font-heading text-xl font-black tracking-tight">
          <span className="grid size-8 place-items-center rounded-xl bg-brand text-background">
            <Workflow aria-hidden="true" className="size-4" strokeWidth={2.6} />
          </span>
          Archflow
        </div>
      )}
      <div className="flex min-w-0 items-center justify-end gap-1.5 sm:gap-2">
        {actions}
        {showUserButton && <UserButton />}
      </div>
    </header>
  );
}
