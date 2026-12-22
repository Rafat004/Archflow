import type { Edge, Node } from "@xyflow/react";

export const CANVAS_SHAPES = {
  rectangle: { width: 160, height: 84 },
  diamond: { width: 176, height: 128 },
  circle: { width: 100, height: 100 },
  pill: { width: 160, height: 64 },
  cylinder: { width: 124, height: 120 },
  hexagon: { width: 144, height: 104 },
} as const;

export type CanvasShape = keyof typeof CANVAS_SHAPES;

export const NODE_COLORS = {
  neutral: { fill: "#1F1F1F", text: "#EDEDED" },
  blue: { fill: "#10233D", text: "#52A8FF" },
  purple: { fill: "#2E1938", text: "#BF7AF0" },
  orange: { fill: "#331B00", text: "#FF990A" },
  red: { fill: "#3C1618", text: "#FF6166" },
  pink: { fill: "#3A1726", text: "#F75F8F" },
  green: { fill: "#0F2E18", text: "#62C073" },
  teal: { fill: "#062822", text: "#0AC7B4" },
} as const;

export interface CanvasNodeData extends Record<string, unknown> {
  label: string;
  color: keyof typeof NODE_COLORS;
  shape: CanvasShape;
}

export type CanvasNode = Node<CanvasNodeData, "canvasNode">;
export interface CanvasEdgeData extends Record<string, unknown> {
  label?: string;
}

export type CanvasEdge = Edge<CanvasEdgeData, "canvasEdge">;
