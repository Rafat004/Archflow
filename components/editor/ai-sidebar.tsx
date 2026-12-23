import { useFeedMessages, useRoom } from "@liveblocks/react";
import { useRealtimeRun } from "@trigger.dev/react-hooks";
import { ArrowUp, Bot, LoaderCircle, Sparkles, X } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { SpecsPanel } from "@/components/editor/specs-panel";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { AI_CHAT_FEED, AI_STATUS_FEED, chatMessageSchema, designActivitySchema, designResultMessageId, designResultText, designRunSchema, type DesignRun } from "@/types/tasks";

const prompts = ["Design an e-commerce backend", "Create a chat app architecture", "Build a CI/CD pipeline"];
const tabClass = "font-heading font-extrabold text-copy-muted dark:text-copy-muted dark:data-active:border-ai-text/25 dark:data-active:bg-ai/20 dark:data-active:text-ai-text";

function DesignRunSubscription({ run, onComplete, onError }: {
  run: DesignRun;
  onComplete: (succeeded: boolean) => void;
  onError: () => void;
}) {
  const { error } = useRealtimeRun(run.runId, {
    accessToken: run.publicToken,
    onComplete: (completed) => onComplete(completed.status === "COMPLETED"),
  });
  useEffect(() => {
    if (error) onError();
  }, [error, onError]);
  return null;
}

export function AiSidebar({ id, open, onClose }: { id: string; open: boolean; onClose: () => void }) {
  const { id: roomId } = useRoom();
  const chat = useFeedMessages(AI_CHAT_FEED);
  const { messages: statusMessages } = useFeedMessages(AI_STATUS_FEED);
  const [draft, setDraft] = useState("");
  const [tab, setTab] = useState("architect");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [failedPrompt, setFailedPrompt] = useState<string | null>(null);
  const [run, setRun] = useState<DesignRun | null>(null);
  const [trackingError, setTrackingError] = useState(false);
  const [subscriptionAttempt, setSubscriptionAttempt] = useState(0);
  const chatLog = useRef<HTMLDivElement>(null);
  const composer = useRef<HTMLTextAreaElement>(null);
  const busy = isSubmitting || !!run;

  const messages = useMemo(() => chat.messages?.flatMap(({ id, data }) => {
    const message = chatMessageSchema.safeParse(data);
    return message.success ? [{ id, ...message.data }] : [];
  }).sort((a, b) => a.timestamp - b.timestamp) ?? [], [chat.messages]);
  const lastMessage = messages.at(-1);
  const retryPrompt = failedPrompt ?? (lastMessage?.role === "user" && !draft.trim() ? lastMessage.content : null);

  const latestStatus = run ? statusMessages?.findLast(({ data }) => {
    const status = designActivitySchema.safeParse(data);
    return status.success && status.data.runId === run.runId;
  }) : undefined;
  const status = designActivitySchema.safeParse(latestStatus?.data);

  useEffect(() => {
    const log = chatLog.current;
    if (open && log) log.scrollTop = log.scrollHeight;
  }, [messages, open]);

  async function submitPrompt(text = draft.trim(), alreadySent = false) {
    if (!text || busy) return;
    setIsSubmitting(true);
    setError(null);
    let sent = alreadySent;
    try {
      if (!sent) {
        const message = await post("/api/ai/chat", { roomId, content: text });
        if (!message.ok) throw new Error("Chat request failed.");
        sent = true;
        setDraft("");
      }

      const response = await post("/api/ai/design", { prompt: text, roomId });
      if (!response.ok) throw new Error("Design request failed.");
      setTrackingError(false);
      setRun(designRunSchema.parse(await response.json()));
      setFailedPrompt(null);
    } catch {
      if (sent) setFailedPrompt(text);
      setError(sent ? "Message sent, but the design run could not start." : "Could not send your message. Try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  async function finishRun(succeeded: boolean) {
    if (!run) return;
    try {
      if (messages.some(({ id }) => id === designResultMessageId(run.runId))) return;
      const response = await post("/api/ai/chat", { roomId, runId: run.runId });
      if (!response.ok && !succeeded) setError(designResultText(false));
    } catch {
      if (!succeeded) setError(designResultText(false));
    } finally {
      setRun(null);
      setTrackingError(false);
    }
  }

  const showTrackingError = useCallback(() => setTrackingError(true), []);

  return (
    <aside
      id={id}
      aria-labelledby={`${id}-title`}
      inert={!open}
      onKeyDown={(event) => {
        if (event.key === "Escape" && !event.defaultPrevented) {
          event.stopPropagation();
          onClose();
        }
      }}
      className={cn(
        "glass-panel absolute inset-y-3 right-3 z-[9] flex w-[min(25rem,calc(100%-1.5rem))] flex-col overflow-hidden rounded-3xl border border-ai-text/25 transition-[translate,opacity,visibility] duration-250 ease-out motion-reduce:transition-none",
        !open && "invisible translate-x-[calc(100%+0.75rem)] opacity-0",
      )}
    >
      {run && <DesignRunSubscription key={`${run.runId}-${subscriptionAttempt}`} run={run} onComplete={(succeeded) => void finishRun(succeeded)} onError={showTrackingError} />}
      <header className="flex shrink-0 items-center gap-3 border-b border-ai-text/15 bg-linear-to-r from-ai/20 to-transparent p-4">
        <div className="grid size-11 shrink-0 place-items-center rounded-2xl border border-ai-text/35 bg-ai/25 text-ai-text">
          <Sparkles aria-hidden="true" className="size-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 id={`${id}-title`} className="text-xl font-black tracking-tight text-copy-primary">AI Workspace</h2>
          <p className="text-xs text-copy-muted">Collaborate with Archflow</p>
        </div>
        <Button type="button" size="icon-sm" variant="ghost" aria-label="Close AI Workspace" onClick={onClose}>
          <X aria-hidden="true" />
        </Button>
      </header>
      <Tabs value={tab} onValueChange={setTab} className="min-h-0 flex-1 gap-0">
        <TabsList aria-label="AI Workspace views" className="mx-4 mt-3 flex h-9 w-auto shrink-0 bg-base/55">
          <TabsTrigger value="architect" className={tabClass}>AI Architect</TabsTrigger>
          <TabsTrigger value="specs" className={tabClass}>Specs</TabsTrigger>
        </TabsList>
        <TabsContent value="architect" className="flex min-h-0 flex-col data-[state=inactive]:hidden">
          <div ref={chatLog} role="log" aria-label="Architecture chat" className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
            {!chat.isLoading && chat.messages && !chat.hasFetchedAll && (
              <Button type="button" size="sm" variant="ghost" disabled={chat.isFetchingMore} onClick={chat.fetchMore}>
                {chat.isFetchingMore ? "Loading…" : "Load earlier messages"}
              </Button>
            )}
            {chat.error ? <p role="alert" className="text-xs text-error">Could not load chat history.</p>
              : chat.isLoading ? <p role="status" className="text-xs text-copy-muted">Loading chat…</p>
              : messages.length ? messages.map(({ id, role, content, sender, timestamp }) => (
              <article key={id} className={cn(
                "max-w-[92%] rounded-2xl px-3 py-2.5 text-sm leading-relaxed wrap-anywhere whitespace-pre-wrap",
                role === "user" ? "self-end rounded-br-sm border border-brand/35 bg-accent-dim text-copy-primary" : "self-start rounded-bl-sm border border-ai-text/25 bg-ai/12 text-copy-primary",
              )}>
                <div className="mb-1 flex flex-wrap items-baseline gap-x-2 text-xs text-copy-secondary">
                  <span className="font-medium">{sender}</span>
                  <time dateTime={new Date(timestamp).toISOString()} className="text-copy-muted">
                    {new Date(timestamp).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" })}
                  </time>
                </div>
                <p>{content}</p>
              </article>
            )) : (
              <div className="m-auto grid w-full max-w-65 justify-items-center gap-3 py-2 text-center">
                <span className="grid size-12 place-items-center rounded-2xl border border-ai-text/25 bg-ai/20 text-ai-text">
                  <Bot aria-hidden="true" className="size-6" />
                </span>
                <p className="font-heading text-base font-extrabold text-copy-primary">Describe a system you want to design.</p>
                <div className="flex flex-wrap justify-center gap-2">
                  {prompts.map((prompt) => (
                    <Button key={prompt} type="button" variant="outline" size="sm" className="h-8 rounded-xl border-ai-text/25 text-ai-text hover:text-copy-primary dark:bg-ai/10 dark:hover:bg-ai/25" disabled={busy} onClick={() => {
                      setDraft(prompt);
                      composer.current?.focus();
                    }}>
                      {prompt}
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </div>
          <form className="grid shrink-0 gap-2 border-t border-surface-border bg-base/30 p-4" onSubmit={(event) => {
            event.preventDefault();
            submitPrompt();
          }}>
            {run && (
              <div className="flex items-center justify-between gap-2 rounded-xl bg-ai/15 px-3 py-2 text-xs text-ai-text">
                <span role="status">{trackingError ? "Live run tracking disconnected." : status.success ? status.data.message : "Design request queued."}</span>
                {trackingError && <Button type="button" size="sm" variant="ghost" onClick={() => {
                  setTrackingError(false);
                  setSubscriptionAttempt((attempt) => attempt + 1);
                }}>Retry</Button>}
              </div>
            )}
            <Textarea
              ref={composer}
              aria-label="Architecture prompt"
              placeholder="Describe your system"
              className="min-h-[72px] max-h-[160px] resize-none overflow-y-auto rounded-2xl border-ai-text/25 px-3 text-copy-primary dark:bg-base/65"
              value={draft}
              disabled={busy}
              maxLength={4000}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
            />
            {error && <p role="alert" className="text-xs text-error">{error}</p>}
            <div className="flex items-center justify-end gap-2">
              {!busy && retryPrompt && (
                <Button type="button" size="sm" variant="ghost" onClick={() => void submitPrompt(retryPrompt, true)}>
                  {failedPrompt ? "Retry design" : "Run last prompt"}
                </Button>
              )}
              <Button type="submit" size="sm" className="lift-button lift-button-ai h-9 rounded-xl px-3" disabled={!draft.trim() || busy}>
                {busy ? <LoaderCircle aria-hidden="true" className="motion-safe:animate-spin" /> : <ArrowUp aria-hidden="true" />}
                {run ? "Designing…" : isSubmitting ? "Sending…" : "Send"}
              </Button>
            </div>
          </form>
        </TabsContent>
        <TabsContent forceMount value="specs" className="min-h-0 overflow-y-auto p-4 data-[state=inactive]:hidden">
          <SpecsPanel chatHistory={messages} visible={open && tab === "specs"} />
        </TabsContent>
      </Tabs>
    </aside>
  );
}

function post(path: string, data: Record<string, string>) {
  return fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
}
