import { NodeToolbar, Position } from "@xyflow/react";
import type { CSSProperties } from "react";

import { NODE_COLORS, type CanvasNodeData } from "@/types/canvas";

type NodeColor = CanvasNodeData["color"];

interface NodeColorToolbarProps {
  selected: boolean;
  color: NodeColor;
  onChange: (color: NodeColor) => void;
}

export function NodeColorToolbar({ selected, color, onChange }: NodeColorToolbarProps) {
  return (
    <NodeToolbar
      isVisible={selected}
      position={Position.Top}
      offset={12}
      role="group"
      aria-label="Node colors"
      className="nodrag nopan flex gap-1.5 rounded-full border border-surface-border bg-elevated p-1.5"
    >
      {(Object.keys(NODE_COLORS) as NodeColor[]).map((name) => {
        const { fill, text } = NODE_COLORS[name];
        return (
          <button
            key={name}
            type="button"
            title={name}
            aria-label={`Set node color to ${name}`}
            aria-pressed={color === name}
            className="grid size-6 place-items-center rounded-full border border-surface-border-subtle hover:shadow-[0_0_6px_var(--swatch-color)] aria-pressed:border-current aria-pressed:ring-1 aria-pressed:ring-current focus-visible:outline-2 focus-visible:outline-offset-2"
            style={{ backgroundColor: fill, color: text, "--swatch-color": text } as CSSProperties}
            onClick={() => onChange(name)}
          >
            <span aria-hidden="true" className="size-2 rounded-full bg-current" />
          </button>
        );
      })}
    </NodeToolbar>
  );
}
