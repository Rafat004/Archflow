"use client";

import {
  ClientSideSuspense,
  LiveblocksProvider,
  RoomProvider,
  useRoom,
  useStatus,
} from "@liveblocks/react/suspense";
import { useLiveblocksFlow } from "@liveblocks/react-flow";
import {
  Background,
  BackgroundVariant,
  ConnectionMode,
  MarkerType,
  MiniMap,
  ReactFlow,
  type DefaultEdgeOptions,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { Button } from "@/components/ui/button";
import type { CanvasEdge, CanvasNode } from "@/types/canvas";

const defaultEdgeOptions = {
  type: "smoothstep",
  markerEnd: { type: MarkerType.ArrowClosed, color: "var(--canvas-edge-color)" },
  style: { stroke: "var(--canvas-edge-color)", strokeWidth: 1 },
} satisfies DefaultEdgeOptions;

export function ProjectCanvas({ roomId }: { roomId: string }) {
  return (
    <section aria-label="Project canvas" className="relative isolate h-full bg-base">
      <LiveblocksProvider authEndpoint="/api/liveblocks-auth">
        <RoomProvider key={roomId} id={roomId} initialPresence={{ cursor: null, isThinking: false }}>
          <ConnectedCanvas />
        </RoomProvider>
      </LiveblocksProvider>
    </section>
  );
}

function ConnectedCanvas() {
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
        <CanvasFlow />
      </ClientSideSuspense>
      {status === "reconnecting" && (
        <p role="status" className="absolute top-4 left-1/2 z-[6] -translate-x-1/2 rounded-xl border border-surface-border bg-surface px-3 py-2 text-sm text-copy-secondary">
          Reconnecting…
        </p>
      )}
    </>
  );
}

function CanvasFlow() {
  const { nodes, edges, onNodesChange, onEdgesChange, onConnect, onDelete } =
    useLiveblocksFlow<CanvasNode, CanvasEdge>({
      suspense: true,
      nodes: { initial: [] },
      edges: { initial: [] },
    });

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onConnect={onConnect}
      onDelete={onDelete}
      connectionMode={ConnectionMode.Loose}
      colorMode="dark"
      defaultEdgeOptions={defaultEdgeOptions}
      fitView
    >
      <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="var(--border-subtle)" />
      <MiniMap<CanvasNode>
        ariaLabel="Canvas minimap"
        bgColor="var(--bg-surface)"
        nodeColor="var(--text-faint)"
        maskColor="var(--bg-base)"
        className="overflow-hidden rounded-xl border border-surface-border"
      />
    </ReactFlow>
  );
}
