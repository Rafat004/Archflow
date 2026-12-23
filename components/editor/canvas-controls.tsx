import { useCanRedo, useCanUndo, useRedo, useUndo } from "@liveblocks/react/suspense";
import { useReactFlow } from "@xyflow/react";
import { Maximize, Minus, Plus, Redo2, Undo2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useKeyboardShortcuts, VIEWPORT_ANIMATION_DURATION } from "@/hooks/useKeyboardShortcuts";
import type { CanvasEdge, CanvasNode } from "@/types/canvas";

const viewportOptions = { duration: VIEWPORT_ANIMATION_DURATION };

export function CanvasControls() {
  const flow = useReactFlow<CanvasNode, CanvasEdge>();
  const undo = useUndo();
  const redo = useRedo();
  const canUndo = useCanUndo();
  const canRedo = useCanRedo();
  useKeyboardShortcuts(flow, { undo, redo });

  return (
    <div
      role="group"
      aria-label="Canvas controls"
      className="glass-panel absolute bottom-[4.5rem] left-4 z-[6] flex items-center gap-1 rounded-full border border-surface-border p-1.5"
    >
      <Button type="button" variant="ghost" size="icon-sm" className="rounded-full" aria-label="Zoom out" title="Zoom out" onClick={() => void flow.zoomOut(viewportOptions)}>
        <Minus aria-hidden="true" />
      </Button>
      <Button type="button" variant="ghost" size="icon-sm" className="rounded-full" aria-label="Fit view" title="Fit view" onClick={() => void flow.fitView(viewportOptions)}>
        <Maximize aria-hidden="true" />
      </Button>
      <Button type="button" variant="ghost" size="icon-sm" className="rounded-full" aria-label="Zoom in" title="Zoom in" onClick={() => void flow.zoomIn(viewportOptions)}>
        <Plus aria-hidden="true" />
      </Button>
      <span className="mx-1 h-4 w-px bg-surface-border" aria-hidden="true" />
      <Button type="button" variant="ghost" size="icon-sm" className="rounded-full" aria-label="Undo" title="Undo" disabled={!canUndo} onClick={undo}>
        <Undo2 aria-hidden="true" />
      </Button>
      <Button type="button" variant="ghost" size="icon-sm" className="rounded-full" aria-label="Redo" title="Redo" disabled={!canRedo} onClick={redo}>
        <Redo2 aria-hidden="true" />
      </Button>
    </div>
  );
}
