import type { MutableFlow } from "@liveblocks/react-flow/node";
import { z } from "zod";

import { CANVAS_SHAPES, NODE_COLORS, type CanvasEdge, type CanvasNode } from "@/types/canvas";

const id = z.string().min(1).max(160);
const label = z.string().trim().min(1).max(120);
const shape = z.enum(Object.keys(CANVAS_SHAPES) as (keyof typeof CANVAS_SHAPES)[]);
const color = z.enum(Object.keys(NODE_COLORS) as (keyof typeof NODE_COLORS)[]);
const side = z.enum(["top", "right", "bottom", "left"]);
const coordinate = z.number().min(-50_000).max(50_000);
const action = z.union([
  z.object({ action: z.literal("addNode"), id, label, shape, color }),
  z.object({ action: z.literal("moveNode"), id, x: coordinate, y: coordinate }),
  z.object({ action: z.literal("resizeNode"), id, width: z.number().min(64).max(800), height: z.number().min(48).max(600) }),
  z.object({ action: z.literal("updateNodeData"), id, label: label.optional(), shape: shape.optional(), color: color.optional() }),
  z.object({ action: z.literal("deleteNode"), id }),
  z.object({ action: z.literal("addEdge"), source: id, target: id, sourceHandle: side, targetHandle: side, label: label.optional() }),
  z.object({ action: z.literal("deleteEdge"), id }),
]);

export const designPlanSchema = z.object({ actions: z.array(action).max(60) });
type DesignPlan = z.infer<typeof designPlanSchema>;

export function applyDesignPlan(flow: MutableFlow<CanvasNode, CanvasEdge>, plan: DesignPlan, runId: string) {
  const originalNodes = new Map(flow.nodes.map((node) => [node.id, node]));
  const originalEdges = new Map(flow.edges.map((edge) => [edge.id, edge]));
  const nodes = new Map(originalNodes);
  const edges = new Map(originalEdges);
  const aliases = new Map<string, string>();
  const startX = Math.max(120, ...flow.nodes.map((node) =>
    node.position.x + (node.width ?? node.measured?.width ?? 176) * (1 - (node.origin?.[0] ?? 0)) + 96,
  ));
  let cursor = null;

  function findNode(alias: string) {
    const node = nodes.get(aliases.get(alias) ?? alias);
    if (!node) throw new Error("Design plan refers to a missing canvas node.");
    return node;
  }

  for (const [index, operation] of plan.actions.entries()) {
    switch (operation.action) {
      case "addNode": {
        if (aliases.has(operation.id) || originalNodes.has(operation.id)) throw new Error("Duplicate node reference in design plan.");
        const nodeId = `ai-${runId}-node-${index}`;
        if (nodes.has(nodeId)) throw new Error("Design node ID already exists.");
        const slot = aliases.size;
        aliases.set(operation.id, nodeId);
        const position = { x: startX + (slot % 3) * 264, y: 120 + Math.floor(slot / 3) * 208 };
        nodes.set(nodeId, {
          id: nodeId, type: "canvasNode", position, ...CANVAS_SHAPES[operation.shape],
          data: { label: operation.label, shape: operation.shape, color: operation.color },
        });
        cursor = position;
        break;
      }
      case "moveNode": {
        const node = findNode(operation.id);
        cursor = { x: operation.x, y: operation.y };
        nodes.set(node.id, { ...node, position: cursor });
        break;
      }
      case "resizeNode": {
        const node = findNode(operation.id);
        const width = node.data.shape === "circle" ? Math.min(operation.width, 600) : operation.width;
        nodes.set(node.id, { ...node, width, height: node.data.shape === "circle" ? width : operation.height });
        cursor = node.position;
        break;
      }
      case "updateNodeData": {
        const node = findNode(operation.id);
        const data = { ...node.data };
        if (operation.label) data.label = operation.label;
        if (operation.shape) data.shape = operation.shape;
        if (operation.color) data.color = operation.color;
        const size = data.shape === "circle" && node.data.shape !== "circle" ? CANVAS_SHAPES.circle : {};
        nodes.set(node.id, { ...node, ...size, data });
        cursor = node.position;
        break;
      }
      case "deleteNode": {
        const node = findNode(operation.id);
        nodes.delete(node.id);
        for (const [edgeId, edge] of edges) {
          if (edge.source === node.id || edge.target === node.id) edges.delete(edgeId);
        }
        cursor = node.position;
        break;
      }
      case "addEdge": {
        const source = findNode(operation.source);
        const target = findNode(operation.target);
        if (source.id === target.id) throw new Error("Design edges must connect distinct nodes.");
        const { sourceHandle, targetHandle } = operation;
        if ([...edges.values()].some((edge) => edge.source === source.id && edge.target === target.id &&
          (edge.sourceHandle ?? "bottom") === sourceHandle && (edge.targetHandle ?? "top") === targetHandle)) break;
        const edgeId = `ai-${runId}-edge-${index}`;
        edges.set(edgeId, {
          id: edgeId, type: "canvasEdge", source: source.id, target: target.id, sourceHandle, targetHandle,
          ...(operation.label && { data: { label: operation.label } }),
        });
        cursor = source.position;
        break;
      }
      case "deleteEdge":
        if (!edges.delete(operation.id) && !originalEdges.has(operation.id)) throw new Error("Design plan refers to a missing canvas edge.");
        break;
    }
  }

  // Resolve the whole plan before writing any shared graph changes.
  flow.removeEdges([...originalEdges.keys()].filter((edgeId) => !edges.has(edgeId)));
  flow.removeNodes([...originalNodes.keys()].filter((nodeId) => !nodes.has(nodeId)));
  for (const [nodeId, node] of nodes) {
    const original = originalNodes.get(nodeId);
    if (!original) flow.addNode(node);
    else if (original !== node) {
      flow.updateNode(nodeId, { position: node.position, width: node.width, height: node.height });
      if (node.data !== original.data) flow.updateNodeData(nodeId, node.data);
    }
  }
  for (const [edgeId, edge] of edges) {
    if (!originalEdges.has(edgeId)) flow.addEdge(edge);
  }
  return cursor;
}
