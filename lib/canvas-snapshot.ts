import { CANVAS_SHAPES, NODE_COLORS, type CanvasEdge, type CanvasNode, type CanvasNodeData } from "@/types/canvas";

export interface CanvasSnapshot {
  nodes: CanvasNode[];
  edges: CanvasEdge[];
}

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function finite(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function readNode(value: unknown): CanvasNode | null {
  if (!record(value) || typeof value.id !== "string" || !value.id ||
      !record(value.position) || !finite(value.position.x) || !finite(value.position.y) ||
      !record(value.data)) return null;
  const { label = "", shape = "rectangle", color = "neutral" } = value.data;
  if (typeof label !== "string" || typeof shape !== "string" || !Object.hasOwn(CANVAS_SHAPES, shape) ||
      typeof color !== "string" || !Object.hasOwn(NODE_COLORS, color)) return null;
  const preset = CANVAS_SHAPES[shape as CanvasNodeData["shape"]];
  const { width = preset.width, height = preset.height, origin } = value;
  if (!finite(width) || width <= 0 || !finite(height) || height <= 0) return null;
  let point: CanvasNode["origin"];
  if (origin !== undefined) {
    if (!Array.isArray(origin) || origin.length !== 2 || !finite(origin[0]) || !finite(origin[1])) return null;
    point = [origin[0], origin[1]];
  }
  return {
    id: value.id,
    type: "canvasNode",
    position: { x: value.position.x, y: value.position.y },
    width,
    height,
    ...(point && { origin: point }),
    ...(typeof value.ariaLabel === "string" && { ariaLabel: value.ariaLabel }),
    data: { label, color: color as CanvasNodeData["color"], shape: shape as CanvasNodeData["shape"] },
  };
}

function readEdge(value: unknown): CanvasEdge | null {
  if (!record(value) || typeof value.id !== "string" || !value.id ||
      typeof value.source !== "string" || !value.source || typeof value.target !== "string" || !value.target) return null;
  const label = record(value.data) && typeof value.data.label === "string" ? value.data.label : value.label;
  return {
    id: value.id,
    type: "canvasEdge",
    source: value.source,
    target: value.target,
    sourceHandle: typeof value.sourceHandle === "string" ? value.sourceHandle : null,
    targetHandle: typeof value.targetHandle === "string" ? value.targetHandle : null,
    ...(typeof label === "string" && { data: { label } }),
  };
}

export function readCanvasSnapshot(value: unknown): CanvasSnapshot | null {
  if (!record(value) || !Array.isArray(value.nodes) || !Array.isArray(value.edges)) return null;
  const nodes: CanvasNode[] = [];
  const edges: CanvasEdge[] = [];
  const nodeIds = new Set<string>();
  const edgeIds = new Set<string>();
  for (const item of value.nodes) {
    const node = readNode(item);
    if (!node || nodeIds.has(node.id)) return null;
    nodeIds.add(node.id);
    nodes.push(node);
  }
  for (const item of value.edges) {
    const edge = readEdge(item);
    if (!edge || edgeIds.has(edge.id)) return null;
    edgeIds.add(edge.id);
    if (nodeIds.has(edge.source) && nodeIds.has(edge.target)) edges.push(edge);
  }
  return { nodes, edges };
}
