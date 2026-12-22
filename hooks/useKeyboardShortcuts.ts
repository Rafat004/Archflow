import type { ReactFlowInstance } from "@xyflow/react";
import { useEffect } from "react";

import type { CanvasEdge, CanvasNode } from "@/types/canvas";

export const VIEWPORT_ANIMATION_DURATION = 180;

type ZoomActions = Pick<ReactFlowInstance<CanvasNode, CanvasEdge>, "zoomIn" | "zoomOut">;

interface HistoryActions {
  undo: () => void;
  redo: () => void;
}

export function useKeyboardShortcuts(flow: ZoomActions, { undo, redo }: HistoryActions) {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.defaultPrevented || event.isComposing || event.altKey) return;
      const target = event.target;
      if (
        target instanceof HTMLElement &&
        (target.isContentEditable || target.closest("input, textarea, select, [role='textbox'], [role='dialog']"))
      ) return;

      const key = event.key.toLowerCase();
      if (event.metaKey || event.ctrlKey) {
        if (key !== "z" && key !== "y") return;
        event.preventDefault();
        if (event.repeat) return;
        if (key === "y" || event.shiftKey) redo();
        else undo();
        return;
      }

      const options = { duration: VIEWPORT_ANIMATION_DURATION };
      if (key === "+" || key === "=") {
        event.preventDefault();
        void flow.zoomIn(options);
      } else if (key === "-") {
        event.preventDefault();
        void flow.zoomOut(options);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [flow, undo, redo]);
}
