import { Handle, NodeResizer, Position, useReactFlow, type NodeProps } from "@xyflow/react";
import { useState } from "react";

import { CanvasShapeSurface } from "@/components/editor/canvas-shape";
import { NodeColorToolbar } from "@/components/editor/node-color-toolbar";
import { cn } from "@/lib/utils";
import { NODE_COLORS, type CanvasNode } from "@/types/canvas";

const handlePositions = [Position.Bottom, Position.Top, Position.Right, Position.Left];

export function CanvasNodeView({ id, data, isConnectable, selected }: NodeProps<CanvasNode>) {
  const { updateNodeData } = useReactFlow<CanvasNode>();
  const [draft, setDraft] = useState<string | null>(null);
  const color = NODE_COLORS[data.color] ?? NODE_COLORS.neutral;
  const labelArea = cn(
    "relative grid h-3/5 w-full min-w-0 place-items-center",
    data.shape === "diamond" && "w-3/5",
  );

  return (
    <div className="group/canvas-node relative grid size-full place-items-center px-3 text-center text-sm font-medium" style={{ color: color.text }}>
      <NodeResizer
        isVisible={selected}
        minWidth={64}
        minHeight={48}
        keepAspectRatio={data.shape === "circle"}
        handleStyle={{ backgroundColor: "var(--bg-elevated)", borderColor: "var(--text-muted)" }}
        lineStyle={{ borderColor: "transparent" }}
      />
      <CanvasShapeSurface shape={data.shape} fill={color.fill} selected={selected} />
      <NodeColorToolbar
        selected={selected}
        color={Object.hasOwn(NODE_COLORS, data.color) ? data.color : "neutral"}
        onChange={(color) => updateNodeData(id, { color })}
      />
      <div
        className={labelArea}
        onDoubleClick={(event) => {
          event.stopPropagation();
          if (draft === null) setDraft(data.label ?? "");
        }}
      >
        {draft === null ? (
          <span className={cn("max-h-full w-full overflow-hidden wrap-anywhere whitespace-pre-wrap", !data.label && "opacity-60")}>
            {data.label || "Add label"}
          </span>
        ) : (
          <textarea
            autoFocus
            aria-label="Node label"
            placeholder="Add label"
            value={draft}
            rows={1}
            className="nodrag nopan nowheel field-sizing-content max-h-full w-full resize-none overflow-auto wrap-anywhere bg-transparent text-center outline-none placeholder:text-current placeholder:opacity-60"
            onChange={(event) => {
              const label = event.target.value;
              setDraft(label);
              updateNodeData(id, { label });
            }}
            onBlur={() => setDraft(null)}
            onKeyDown={(event) => {
              event.stopPropagation();
              if (event.key === "Escape") {
                event.preventDefault();
                event.currentTarget.blur();
              }
            }}
          />
        )}
      </div>
      {handlePositions.map((position) => (
        <Handle
          key={position}
          id={position}
          type="source"
          position={position}
          isConnectable={isConnectable}
          className={cn(
            "z-10 opacity-0 transition-opacity group-hover/canvas-node:opacity-100 group-focus-within/canvas-node:opacity-100",
            "[&.connectingfrom]:opacity-100 [&.connectingto]:opacity-100",
            // Extend the pointer target around the measured handle.
            "after:absolute after:-inset-1",
          )}
          style={{ width: 8, height: 8, background: "var(--canvas-edge-color)", borderColor: "var(--bg-base)" }}
        />
      ))}
    </div>
  );
}
