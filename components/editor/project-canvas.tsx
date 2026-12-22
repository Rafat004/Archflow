"use client";

import {
  ClientSideSuspense,
  LiveblocksProvider,
  RoomProvider,
  useRoom,
  useSelf,
  useStatus,
  useUpdateMyPresence,
} from "@liveblocks/react/suspense";
import { useLiveblocksFlow } from "@liveblocks/react-flow";
import {
  Background,
  BackgroundVariant,
  ConnectionMode,
  getNodesBounds,
  MarkerType,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Connection,
  type DefaultEdgeOptions,
  type XYPosition,
} from "@xyflow/react";
import { useCallback, useEffect, useMemo, useRef, useState, type DragEvent } from "react";
import "@xyflow/react/dist/style.css";

import { CanvasNodeView } from "@/components/editor/canvas-node";
import { CanvasEdgeView } from "@/components/editor/canvas-edge";
import { CanvasControls } from "@/components/editor/canvas-controls";
import { CanvasCursors, CanvasParticipants } from "@/components/editor/canvas-presence";
import { CanvasSaveButton } from "@/components/editor/canvas-save-button";
import type { CanvasTemplate } from "@/components/editor/starter-templates";
import { StarterTemplatesModal } from "@/components/editor/starter-templates-modal";
import {
  CANVAS_SHAPE_MIME_TYPE,
  readShapePreset,
  ShapePanel,
  type ShapePreset,
} from "@/components/editor/shape-panel";
import { Button } from "@/components/ui/button";
import { VIEWPORT_ANIMATION_DURATION } from "@/hooks/useKeyboardShortcuts";
import { useCanvasRestore, useCanvasSave } from "@/hooks/use-canvas-save";
import { readCanvasSnapshot, type CanvasSnapshot } from "@/lib/canvas-snapshot";
import type { CanvasEdge, CanvasNode } from "@/types/canvas";

const nodeTypes = { canvasNode: CanvasNodeView };
const edgeTypes = { canvasEdge: CanvasEdgeView, smoothstep: CanvasEdgeView };

const defaultEdgeOptions = {
  type: "canvasEdge",
  markerEnd: { type: MarkerType.ArrowClosed, color: "var(--canvas-edge-color)" },
  style: { stroke: "var(--canvas-edge-color)", strokeWidth: 1 },
} satisfies DefaultEdgeOptions;

export function ProjectCanvas({ roomId, userId, hasSavedCanvas = false }: {
  roomId: string;
  userId: string;
  hasSavedCanvas?: boolean;
}) {
  return (
    <section aria-label="Project canvas" className="relative isolate h-full bg-base">
      <LiveblocksProvider authEndpoint="/api/liveblocks-auth">
        <RoomProvider key={roomId} id={roomId} initialPresence={{ cursor: null, thinking: false }}>
          <ConnectedCanvas userId={userId} hasSavedCanvas={hasSavedCanvas} />
          <CanvasParticipants userId={userId} />
        </RoomProvider>
      </LiveblocksProvider>
    </section>
  );
}

function ConnectedCanvas({ userId, hasSavedCanvas }: { userId: string; hasSavedCanvas: boolean }) {
  const room = useRoom();
  const status = useStatus();

  if (status === "disconnected") {
    return (
      <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
        <p role="alert" className="text-sm text-copy-secondary">Could not connect to the canvas.</p>
        <Button type="button" size="sm" variant="outline" onClick={() => room.reconnect()}>
          Retry connection
        </Button>
      </div>
    );
  }

  return (
    <>
      <ClientSideSuspense fallback={
        <p role="status" className="grid h-full place-items-center text-sm text-copy-secondary">
          Loading canvas…
        </p>
      }>
        <ReactFlowProvider>
          <CanvasFlow userId={userId} hasSavedCanvas={hasSavedCanvas} />
        </ReactFlowProvider>
      </ClientSideSuspense>
      {status === "reconnecting" && (
        <p role="status" className="absolute top-4 left-1/2 z-[6] -translate-x-1/2 rounded-xl border border-surface-border bg-surface px-3 py-2 text-sm text-copy-secondary">
          Reconnecting…
        </p>
      )}
    </>
  );
}

function CanvasFlow({ userId, hasSavedCanvas }: { userId: string; hasSavedCanvas: boolean }) {
  const { screenToFlowPosition, fitView } = useReactFlow<CanvasNode, CanvasEdge>();
  const room = useRoom();
  const connectionId = useSelf((self) => self.connectionId);
  const updateMyPresence = useUpdateMyPresence();
  const canvasRef = useRef<HTMLDivElement>(null);
  const nodeSequence = useRef(0);
  const pendingTemplateFit = useRef<CanvasNode[]>([]);
  const { nodes, edges, onNodesChange, onEdgesChange, onConnect, onDelete } =
    useLiveblocksFlow<CanvasNode, CanvasEdge>({
      suspense: true,
      nodes: { initial: [] },
      edges: { initial: [] },
    });
  const [fitInitialGraph] = useState(() => nodes.length > 0);
  const empty = nodes.length === 0 && edges.length === 0;
  const applySnapshot = useCallback((snapshot: CanvasSnapshot) => {
    pendingTemplateFit.current = snapshot.nodes;
    onNodesChange(snapshot.nodes.map((item) => ({ type: "add", item })));
    onEdgesChange(snapshot.edges.map((item) => ({ type: "add", item })));
  }, [onNodesChange, onEdgesChange]);
  const restore = useCanvasRestore(hasSavedCanvas && empty, applySnapshot);
  const payload = useMemo(() => {
    const snapshot = readCanvasSnapshot({ nodes, edges });
    return snapshot ? JSON.stringify(snapshot) : null;
  }, [nodes, edges]);
  const save = useCanvasSave(room.id, payload, restore);
  const displayedEdges = useMemo(() => {
    const customNodes = new Set(nodes.filter((node) => node.type === "canvasNode").map((node) => node.id));
    // Early canvases connected to an unnamed top target handle.
    return edges.map((edge) =>
      !edge.targetHandle && customNodes.has(edge.target) ? { ...edge, targetHandle: "top" } : edge,
    );
  }, [nodes, edges]);

  useEffect(() => {
    const imported = pendingTemplateFit.current;
    if (!imported.length || !imported.every(({ id }) => nodes.some((node) => node.id === id))) return;
    pendingTemplateFit.current = [];
    void fitView({ nodes: imported, duration: VIEWPORT_ANIMATION_DURATION });
  }, [nodes, fitView]);

  function importTemplate(template: CanvasTemplate) {
    const prefix = `${template.id}-${crypto.randomUUID()}`;
    const templateBounds = getNodesBounds(template.nodes);
    const bounds = nodes.length ? getNodesBounds(nodes) : null;
    const offset = bounds
      ? { x: bounds.x + bounds.width + 96 - templateBounds.x, y: bounds.y - templateBounds.y }
      : { x: 0, y: 0 };
    const imported = template.nodes.map((node) => ({
      ...node,
      id: `${prefix}-${node.id}`,
      position: { x: node.position.x + offset.x, y: node.position.y + offset.y },
      data: { ...node.data },
    }));
    const importedEdges = template.edges.map((edge) => ({
      ...edge,
      id: `${prefix}-${edge.id}`,
      source: `${prefix}-${edge.source}`,
      target: `${prefix}-${edge.target}`,
    }));
    pendingTemplateFit.current = imported;
    room.batch(() => {
      onNodesChange(imported.map((item) => ({ type: "add", item })));
      onEdgesChange(importedEdges.map((item) => ({ type: "add", item })));
    });
  }

  function connectEdge(connection: Connection) {
    const customConnection = { ...connection, type: "canvasEdge" };
    onConnect(customConnection);
  }

  function addShape({ shape, width, height }: ShapePreset, screenPosition: XYPosition) {
    const node: CanvasNode = {
      id: `${shape}-${Date.now()}-${connectionId}-${++nodeSequence.current}`,
      type: "canvasNode",
      position: screenToFlowPosition(screenPosition),
      origin: [0.5, 0.5],
      width,
      height,
      ariaLabel: `${shape} node`,
      data: { label: "", color: "neutral", shape },
    };
    onNodesChange([{ type: "add", item: node }]);
  }

  function onDragOver(event: DragEvent<HTMLDivElement>) {
    if (!event.dataTransfer.types.includes(CANVAS_SHAPE_MIME_TYPE)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = "copy";
  }

  function onDrop(event: DragEvent<HTMLDivElement>) {
    if (!event.dataTransfer.types.includes(CANVAS_SHAPE_MIME_TYPE)) return;
    event.preventDefault();
    const preset = readShapePreset(event.dataTransfer.getData(CANVAS_SHAPE_MIME_TYPE));
    if (preset) addShape(preset, { x: event.clientX, y: event.clientY });
  }

  function addAtCenter(preset: ShapePreset) {
    const bounds = canvasRef.current?.getBoundingClientRect();
    if (bounds) addShape(preset, { x: bounds.left + bounds.width / 2, y: bounds.top + bounds.height / 2 });
  }

  return (
    <>
      <div ref={canvasRef} className="size-full" onDragOver={onDragOver} onDrop={onDrop}>
        <ReactFlow
          nodes={nodes}
          edges={displayedEdges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={connectEdge}
          onDelete={onDelete}
          onMouseMove={(event) => updateMyPresence({ cursor: screenToFlowPosition({ x: event.clientX, y: event.clientY }) })}
          onMouseLeave={() => updateMyPresence({ cursor: null })}
          connectionMode={ConnectionMode.Loose}
          colorMode="dark"
          defaultEdgeOptions={defaultEdgeOptions}
          fitView={fitInitialGraph}
        >
          <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="var(--border-subtle)" />
        </ReactFlow>
      </div>
      <CanvasCursors userId={userId} />
      <ShapePanel onAddShape={addAtCenter} />
      <CanvasControls />
      <StarterTemplatesModal onImport={importTemplate} />
      <CanvasSaveButton
        status={restore.status === "error" ? "load-error" : restore.status === "loading" ? "loading" : save.status}
        onClick={restore.status === "error" ? restore.retry : save.saveNow}
      />
    </>
  );
}
