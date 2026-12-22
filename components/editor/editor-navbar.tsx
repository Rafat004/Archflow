import { UserButton } from "@clerk/nextjs";
import { PanelLeftClose, PanelLeftOpen } from "lucide-react";
import type { Ref } from "react";

import { Button } from "@/components/ui/button";

interface EditorNavbarProps {
  sidebarId: string;
  isSidebarOpen: boolean;
  onSidebarToggle: () => void;
  sidebarToggleRef: Ref<HTMLButtonElement>;
}

export function EditorNavbar({
  sidebarId,
  isSidebarOpen,
  onSidebarToggle,
  sidebarToggleRef,
}: EditorNavbarProps) {
  const SidebarIcon = isSidebarOpen ? PanelLeftClose : PanelLeftOpen;

  return (
    <header className="grid h-14 shrink-0 grid-cols-[1fr_auto_1fr] items-center border-b border-surface-border bg-surface px-4">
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
      <div className="text-sm font-semibold text-copy-primary">Archflow</div>
      <div className="flex justify-end">
        <UserButton />
      </div>
    </header>
  );
}
