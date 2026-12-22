import { LiveMap, LiveObject } from "@liveblocks/client";
import { useRoom } from "@liveblocks/react/suspense";
import { useEffect, useRef, useState } from "react";

import { readCanvasSnapshot, type CanvasSnapshot } from "@/lib/canvas-snapshot";

export type SaveStatus = "idle" | "saving" | "saved" | "error";

interface RestoreState {
  status: "loading" | "ready" | "error";
  baseline?: string;
}

export function useCanvasRestore(shouldLoad: boolean, applySnapshot: (snapshot: CanvasSnapshot) => void) {
  const room = useRoom();
  const [state, setState] = useState<RestoreState>({ status: shouldLoad ? "loading" : "ready" });

  useEffect(() => {
    if (state.status !== "loading") return;
    const controller = new AbortController();

    async function restore() {
      try {
        const { root } = await room.getStorage();
        function roomHasContent() {
          const flow = root.get("flow");
          if (!(flow instanceof LiveObject)) return false;
          const nodes = flow.get("nodes");
          const edges = flow.get("edges");
          return (nodes instanceof LiveMap && nodes.size > 0) || (edges instanceof LiveMap && edges.size > 0);
        }

        if (controller.signal.aborted) return;
        if (roomHasContent()) {
          setState({ status: "ready" });
          return;
        }
        const response = await fetch(`/api/projects/${encodeURIComponent(room.id)}/canvas`, {
          cache: "no-store",
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Could not load the canvas snapshot.");
        const input: unknown = await response.json();
        if (controller.signal.aborted) return;
        const snapshot = input === null ? null : readCanvasSnapshot(input);
        if (input !== null && !snapshot) throw new Error("Invalid saved canvas.");
        let baseline: string | undefined;
        room.history.disable(() => room.batch(() => {
          if (snapshot && !roomHasContent()) {
            applySnapshot(snapshot);
            baseline = JSON.stringify(snapshot);
          }
        }));
        setState({ status: "ready", baseline });
      } catch {
        if (!controller.signal.aborted) setState({ status: "error" });
      }
    }

    void restore();
    return () => controller.abort();
  }, [applySnapshot, room, state.status]);

  return { ...state, retry: () => setState({ status: "loading" }) };
}

export function useCanvasSave(projectId: string, body: string | null, restore: RestoreState) {
  const [result, setResult] = useState<{ status: "saving" | "saved" | "error"; body: string }>();
  const pending = useRef(false);

  async function saveNow() {
    if (pending.current || restore.status !== "ready" || body === null) return;

    pending.current = true;
    setResult({ status: "saving", body });
    try {
      const response = await fetch(`/api/projects/${encodeURIComponent(projectId)}/canvas`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body,
      });
      if (!response.ok) throw new Error("Canvas save failed.");
      setResult({ status: "saved", body });
    } catch {
      setResult({ status: "error", body });
    } finally {
      pending.current = false;
    }
  }

  const savedBody = result?.status === "saved" ? result.body : restore.baseline;
  const status: SaveStatus = result?.status === "saving" || result?.status === "error"
    ? result.status
    : body === null ? "error" : savedBody === body ? "saved" : "idle";

  return { status, saveNow };
}
