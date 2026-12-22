import { cn } from "@/lib/utils";
import type { CanvasShape } from "@/types/canvas";

const svgOutlines = {
  diamond: "M50 1 99 50 50 99 1 50Z",
  hexagon: "M23 1H77L99 50 77 99H23L1 50Z",
  cylinder: "M1 15a49 14 0 0 1 98 0v70a49 14 0 0 1-98 0Z",
};

interface CanvasShapeSurfaceProps {
  shape: CanvasShape;
  fill: string;
  selected?: boolean;
}

export function CanvasShapeSurface({ shape, fill, selected }: CanvasShapeSurfaceProps) {
  const borderColor = selected ? "var(--accent-primary)" : "var(--border-subtle)";

  if (shape === "diamond" || shape === "hexagon" || shape === "cylinder") {
    return (
      <svg
        aria-hidden="true"
        data-shape={shape}
        className="pointer-events-none absolute inset-0 size-full"
        viewBox="0 0 100 100"
        preserveAspectRatio="none"
        fill={fill}
        stroke={borderColor}
        strokeLinejoin="round"
      >
        <path d={svgOutlines[shape]} vectorEffect="non-scaling-stroke" />
        {shape === "cylinder" && (
          <path d="M1 15a49 14 0 0 0 98 0" fill="none" vectorEffect="non-scaling-stroke" />
        )}
      </svg>
    );
  }

  return (
    <div
      aria-hidden="true"
      data-shape={shape}
      className={cn(
        "pointer-events-none absolute inset-0 border",
        shape === "circle" || shape === "pill" ? "rounded-full" : "rounded-xl",
      )}
      style={{ backgroundColor: fill, borderColor }}
    />
  );
}
