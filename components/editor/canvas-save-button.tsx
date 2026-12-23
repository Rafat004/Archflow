import { Check, CircleAlert, LoaderCircle, Save } from "lucide-react";
import { createContext, useContext } from "react";
import { createPortal } from "react-dom";

import { Button } from "@/components/ui/button";
import type { SaveStatus } from "@/hooks/use-canvas-save";

export const CanvasSaveSlot = createContext<HTMLDivElement | null>(null);

export function CanvasSaveButton({ status, onClick }: {
  status: SaveStatus | "loading" | "load-error";
  onClick: () => void;
}) {
  const slot = useContext(CanvasSaveSlot);
  if (!slot) return null;

  const pending = status === "saving" || status === "loading";
  const Icon = pending ? LoaderCircle : status === "saved" ? Check :
    status === "error" || status === "load-error" ? CircleAlert : Save;
  const label = {
    idle: "Save",
    saving: "Saving…",
    saved: "Saved",
    error: "Save failed",
    loading: "Loading canvas…",
    "load-error": "Retry canvas load",
  }[status];

  return createPortal(
    <Button type="button" size="sm" variant="ghost" className="lift-button h-8 rounded-xl sm:h-9 sm:px-3" disabled={pending} onClick={onClick} title={label} aria-label={label}>
      <Icon aria-hidden="true" className={pending ? "motion-safe:animate-spin" : undefined} />
      <span aria-live="polite" className="sr-only md:not-sr-only">{label}</span>
    </Button>,
    slot,
  );
}
