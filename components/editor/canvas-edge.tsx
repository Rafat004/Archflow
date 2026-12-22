import { BaseEdge, EdgeLabelRenderer, getSmoothStepPath, useReactFlow, type EdgeProps } from "@xyflow/react";
import { useState } from "react";

import { cn } from "@/lib/utils";
import type { CanvasEdge, CanvasNode } from "@/types/canvas";

export function CanvasEdgeView({
  id, data, label, selected, markerEnd, style,
  sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition,
}: EdgeProps<CanvasEdge>) {
  const { updateEdgeData } = useReactFlow<CanvasNode, CanvasEdge>();
  const [draft, setDraft] = useState<string | null>(null);
  const [hovered, setHovered] = useState(false);
  const text = data?.label ?? (typeof label === "string" ? label : "");
  const [path, labelX, labelY] = getSmoothStepPath({
    sourceX, sourceY, sourcePosition, targetX, targetY, targetPosition, borderRadius: 0,
  });

  function finishEditing() {
    if (draft !== null && draft !== text) updateEdgeData(id, { label: draft });
    setDraft(null);
  }

  return (
    <g
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onDoubleClick={(event) => {
        event.stopPropagation();
        setDraft((current) => current ?? text);
      }}
    >
      <BaseEdge
        id={id}
        path={path}
        markerEnd={markerEnd}
        interactionWidth={24}
        className={cn("transition-opacity", selected || hovered ? "opacity-100" : "opacity-65")}
        style={{ ...style, strokeLinecap: "round", strokeLinejoin: "round" }}
      />
      {(draft !== null || text) && (
        <EdgeLabelRenderer>
          <div
            className="nodrag nopan pointer-events-auto absolute max-w-60 rounded-lg border border-surface-border bg-surface px-2 py-1 text-xs text-copy-primary"
            style={{ transform: `translate(-50%, -50%) translate(${labelX}px, ${labelY}px)` }}
          >
            {draft !== null ? (
              <input
                autoFocus
                aria-label="Edge label"
                placeholder="Edge label"
                value={draft}
                className="field-sizing-content min-w-16 max-w-full bg-transparent outline-none"
                onChange={(event) => setDraft(event.target.value)}
                onBlur={finishEditing}
                onKeyDown={(event) => {
                  event.stopPropagation();
                  if (event.key === "Escape") {
                    event.preventDefault();
                    setDraft(null);
                  }
                  if (event.key === "Enter") {
                    event.preventDefault();
                    event.currentTarget.blur();
                  }
                }}
              />
            ) : <span className="wrap-anywhere">{text}</span>}
          </div>
        </EdgeLabelRenderer>
      )}
    </g>
  );
}
