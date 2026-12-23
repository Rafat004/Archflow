import { useRoom } from "@liveblocks/react";
import { useRealtimeRun } from "@trigger.dev/react-hooks";
import { Download, FileText, LoaderCircle } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Markdown from "react-markdown";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import type { generateSpec } from "@/trigger/generate-spec";
import { specListSchema, type SpecSummary } from "@/types/specs";
import { runIdSchema } from "@/types/tasks";

type ChatEntry = { role: "user" | "assistant"; content: string };
type Preview = { markdown: string } | { error: string };

function SpecPreview({ url, onClose, restoreFocus, spec }: {
  url: string;
  onClose: () => void;
  restoreFocus: (event: Event) => void;
  spec: SpecSummary;
}) {
  const [preview, setPreview] = useState<Preview | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    fetch(url, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error();
        return response.text();
      })
      .then((markdown) => setPreview({ markdown }))
      .catch(() => {
        if (!controller.signal.aborted) setPreview({ error: "Could not load this specification." });
      });
    return () => controller.abort();
  }, [url]);

  return (
    <Dialog open onOpenChange={(open) => { if (!open) onClose(); }}>
      <DialogContent className="glass-panel rounded-3xl motion-reduce:animate-none sm:max-w-3xl" onCloseAutoFocus={restoreFocus}>
        <DialogHeader className="min-w-0 pr-8">
          <DialogTitle className="wrap-anywhere">{spec.filename}</DialogTitle>
          <DialogDescription>Generated technical specification</DialogDescription>
        </DialogHeader>
        <ScrollArea className="h-[min(62vh,36rem)] rounded-xl border border-surface-border bg-base" tabIndex={0} aria-label="Specification content">
          <div className="min-w-0 space-y-3 p-4 leading-relaxed wrap-anywhere [&_a]:text-brand [&_a]:underline [&_blockquote]:border-l-2 [&_blockquote]:border-surface-border [&_blockquote]:pl-3 [&_code]:font-mono [&_h1]:text-xl [&_h1]:font-semibold [&_h2]:text-lg [&_h2]:font-semibold [&_h3]:font-semibold [&_ol]:list-decimal [&_ol]:pl-5 [&_pre]:overflow-x-auto [&_pre]:rounded-xl [&_pre]:bg-elevated [&_pre]:p-3 [&_ul]:list-disc [&_ul]:pl-5">
            {!preview ? <p role="status">Loading specification…</p>
              : "error" in preview ? <p role="alert" className="text-error">{preview.error}</p>
              : <Markdown skipHtml disallowedElements={["img"]}>{preview.markdown}</Markdown>}
          </div>
        </ScrollArea>
        <DialogFooter>
          <DialogClose asChild><Button type="button" variant="outline">Close</Button></DialogClose>
          <Button asChild><a href={`${url}/download`} download><Download aria-hidden="true" />Download Markdown</a></Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function SpecRunStatus({ runId, token, onComplete, onError }: {
  runId: string; token: string; onComplete: (succeeded: boolean) => void; onError: () => void;
}) {
  const { run, error } = useRealtimeRun<typeof generateSpec>(runId, {
    accessToken: token,
    onComplete: (result) => onComplete(result.status === "COMPLETED"),
  });
  useEffect(() => { if (error) onError(); }, [error, onError]);
  const status = run?.metadata?.status;
  return <p role="status" className="text-xs text-ai-text">{typeof status === "string" ? status : "Specification queued…"}</p>;
}

async function postJson(url: string, payload: unknown) {
  const response = await fetch(url, {
    method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload),
  });
  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(typeof body?.error === "string" ? body.error : "Spec request failed. Try again.");
  }
  return response.json();
}

function graphItems(value: unknown): unknown[] {
  return value && typeof value === "object" ? Object.values(value) : [];
}

export function SpecsPanel({ chatHistory, visible }: { chatHistory: ChatEntry[]; visible: boolean }) {
  const room = useRoom();
  const listUrl = `/api/projects/${encodeURIComponent(room.id)}/specs`;
  const [specs, setSpecs] = useState<SpecSummary[] | null>(null);
  const [listError, setListError] = useState(false);
  const [refresh, setRefresh] = useState(0);
  const [selected, setSelected] = useState<SpecSummary | null>(null);
  const previewTrigger = useRef<HTMLButtonElement | null>(null);
  const [starting, setStarting] = useState(false);
  const [runId, setRunId] = useState<string | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!visible) return;
    const controller = new AbortController();
    fetch(listUrl, { signal: controller.signal })
      .then((response) => {
        if (!response.ok) throw new Error();
        return response.json();
      })
      .then((data) => {
        setSpecs(specListSchema.parse(data));
        setListError(false);
      })
      .catch(() => { if (!controller.signal.aborted) setListError(true); });
    return () => controller.abort();
  }, [listUrl, refresh, visible]);

  async function trackRun(id: string) {
    const data = await postJson("/api/ai/spec/token", { runId: id });
    setToken(z.object({ token: z.string().min(1) }).parse(data).token);
  }

  async function generate() {
    setStarting(true);
    setError(null);
    try {
      const { root } = await room.getStorage();
      const flow = root.get("flow")?.toJSON();
      const data = await postJson("/api/ai/spec", {
        roomId: room.id, chatHistory: chatHistory.slice(-50), nodes: graphItems(flow?.nodes), edges: graphItems(flow?.edges),
      });
      const { runId: id } = z.object({ runId: runIdSchema }).parse(data);
      setRunId(id);
      await trackRun(id);
    } catch (error) {
      setError(error instanceof Error ? error.message : "Could not start spec generation.");
    } finally {
      setStarting(false);
    }
  }

  function finishRun(succeeded: boolean) {
    setRunId(null);
    setToken(null);
    setError(succeeded ? null : "Could not generate or save the specification.");
    setRefresh((current) => current + 1);
  }

  const busy = starting || !!runId;
  return (
    <div className="grid gap-3">
      <Button type="button" size="sm" className="lift-button lift-button-ai h-9 justify-self-start rounded-xl px-3" disabled={busy} onClick={() => void generate()}>
        {busy ? <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" /> : <FileText aria-hidden="true" />}
        {busy ? "Generating…" : "Generate Spec"}
      </Button>
      {runId && token && (
        <SpecRunStatus key={runId} runId={runId} token={token} onComplete={finishRun} onError={() => setError("Live spec tracking disconnected.")} />
      )}
      {error && <p role="alert" className="text-xs text-error">{error}</p>}
      {error && runId && (
        <Button type="button" size="sm" variant="outline" disabled={starting} onClick={async () => {
          setStarting(true);
          setToken(null);
          setError(null);
          try { await trackRun(runId); } catch { setError("Could not reconnect to the spec run."); }
          finally { setStarting(false); }
        }}>Retry tracking</Button>
      )}
      {listError ? <p role="alert" className="text-xs text-error">Could not load specs. <button type="button" className="underline" onClick={() => setRefresh((value) => value + 1)}>Retry</button></p>
        : !specs ? <p role="status" className="text-xs text-copy-muted">Loading specs…</p>
        : !specs.length ? <p className="text-xs text-copy-muted">No specifications yet.</p>
        : <ul aria-label="Generated specifications" className="grid gap-2">
          {specs.map((spec) => (
            <li key={spec.id} className="glass-panel flex items-center gap-2 rounded-xl border border-surface-border p-2">
              <button type="button" className="flex min-w-0 flex-1 items-center gap-2 rounded-lg px-1 text-left text-sm hover:text-ai-text" onClick={(event) => {
                previewTrigger.current = event.currentTarget;
                setSelected(spec);
              }}>
                <FileText aria-hidden="true" className="size-4 shrink-0 text-ai-text" />
                <span className="min-w-0">
                  <span className="block truncate" title={spec.filename}>{spec.filename}</span>
                  <time className="block text-xs text-copy-muted" dateTime={spec.createdAt}>{new Date(spec.createdAt).toLocaleString()}</time>
                </span>
              </button>
              <Button asChild variant="ghost" size="icon-sm">
                <a href={`${listUrl}/${encodeURIComponent(spec.id)}/download`} download aria-label={`Download ${spec.filename}`}><Download aria-hidden="true" /></a>
              </Button>
            </li>
          ))}
        </ul>}
      {selected && <SpecPreview key={selected.id} spec={selected} url={`${listUrl}/${encodeURIComponent(selected.id)}`} onClose={() => setSelected(null)} restoreFocus={(event) => {
        const trigger = previewTrigger.current;
        if (trigger?.isConnected) {
          event.preventDefault();
          trigger.focus();
        }
      }} />}
    </div>
  );
}
