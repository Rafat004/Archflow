import { Circle, Cylinder, Diamond, Hexagon, Pill, RectangleHorizontal } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { CanvasShapeSurface } from "@/components/editor/canvas-shape";
import { Button } from "@/components/ui/button";
import { CANVAS_SHAPES, NODE_COLORS, type CanvasShape } from "@/types/canvas";

export const CANVAS_SHAPE_MIME_TYPE = "application/x-archflow-shape";

export interface ShapePreset {
  shape: CanvasShape;
  width: number;
  height: number;
}

interface ShapePreview {
  preset: ShapePreset;
  x: number;
  y: number;
}

const shapeIcons = {
  rectangle: RectangleHorizontal,
  diamond: Diamond,
  circle: Circle,
  pill: Pill,
  cylinder: Cylinder,
  hexagon: Hexagon,
} satisfies Record<CanvasShape, typeof Circle>;

export function readShapePreset(raw: string): ShapePreset | null {
  let payload: unknown;
  try {
    payload = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!payload || typeof payload !== "object" || !("shape" in payload)) return null;

  const { shape } = payload;
  if (!isCanvasShape(shape)) return null;

  const size = CANVAS_SHAPES[shape];
  if (
    !("width" in payload) || !("height" in payload) ||
    payload.width !== size.width || payload.height !== size.height
  ) return null;

  return { shape, ...size };
}

function isCanvasShape(shape: unknown): shape is CanvasShape {
  return typeof shape === "string" && Object.hasOwn(CANVAS_SHAPES, shape);
}

export function ShapePanel({ onAddShape }: { onAddShape: (preset: ShapePreset) => void }) {
  const [preview, setPreview] = useState<ShapePreview | null>(null);
  const nativeDragImage = useRef<HTMLCanvasElement>(null);
  const isDragging = preview !== null;

  useEffect(() => {
    if (!isDragging) return;

    function movePreview(event: DragEvent) {
      setPreview((current) => current && { ...current, x: event.clientX, y: event.clientY });
    }
    function clearPreview() {
      setPreview(null);
    }

    document.addEventListener("dragover", movePreview, true);
    document.addEventListener("drop", clearPreview, true);
    return () => {
      document.removeEventListener("dragover", movePreview, true);
      document.removeEventListener("drop", clearPreview, true);
    };
  }, [isDragging]);

  return (
    <div
      role="group"
      aria-label="Canvas shapes"
      className="glass-panel absolute bottom-4 left-1/2 z-[6] flex max-w-[calc(100%-1rem)] -translate-x-1/2 items-center gap-1 overflow-x-auto rounded-full border border-surface-border p-1.5"
    >
      <canvas
        ref={nativeDragImage}
        width={1}
        height={1}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 size-px opacity-0"
      />
      {(Object.keys(shapeIcons) as CanvasShape[]).map((shape) => {
        const Icon = shapeIcons[shape];
        const preset = { shape, ...CANVAS_SHAPES[shape] };

        return (
          <Button
            key={shape}
            type="button"
            size="icon-sm"
            variant="ghost"
            aria-label={`Add ${shape}`}
            title={`Add ${shape}`}
            draggable
            className="shrink-0 cursor-grab rounded-full text-copy-secondary hover:text-brand active:cursor-grabbing"
            onDragStart={(event) => {
              event.dataTransfer.setData(CANVAS_SHAPE_MIME_TYPE, JSON.stringify(preset));
              event.dataTransfer.effectAllowed = "copy";
              if (nativeDragImage.current) event.dataTransfer.setDragImage(nativeDragImage.current, 0, 0);
              setPreview({ preset, x: event.clientX, y: event.clientY });
            }}
            onDragEnd={() => setPreview(null)}
            onClick={() => onAddShape(preset)}
          >
            <Icon aria-hidden="true" />
          </Button>
        );
      })}
      {preview && createPortal(
        <div
          aria-hidden="true"
          data-shape-preview=""
          className="pointer-events-none fixed z-50 -translate-x-1/2 -translate-y-1/2 opacity-70"
          style={{ left: preview.x, top: preview.y, width: preview.preset.width, height: preview.preset.height }}
        >
          <CanvasShapeSurface shape={preview.preset.shape} fill={NODE_COLORS.neutral.fill} selected />
        </div>,
        document.body,
      )}
    </div>
  );
}
