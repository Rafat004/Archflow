import { ArrowUp, Bot, Download, FileText, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const prompts = ["Design an e-commerce backend", "Create a chat app architecture", "Build a CI/CD pipeline"];
const tabClass = "text-copy-muted dark:text-copy-muted dark:data-active:border-transparent dark:data-active:bg-accent-dim dark:data-active:text-brand";

interface Message {
  role: "user" | "assistant";
  text: string;
}

export function AiSidebar({ id, open, onClose }: { id: string; open: boolean; onClose: () => void }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [draft, setDraft] = useState("");
  const [showSpecNotice, setShowSpecNotice] = useState(false);
  const chatLog = useRef<HTMLDivElement>(null);
  const composer = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    const log = chatLog.current;
    if (open && log) log.scrollTop = log.scrollHeight;
  }, [messages, open]);

  function submitPrompt() {
    const text = draft.trim();
    if (!text) return;
    setMessages((current) => [
      ...current,
      { role: "user", text },
      { role: "assistant", text: "AI generation is coming in a later update." },
    ]);
    setDraft("");
  }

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
        "absolute inset-y-3 right-3 z-[9] flex w-[min(24rem,calc(100%-1.5rem))] flex-col overflow-hidden rounded-2xl border border-surface-border bg-base/95 shadow-xl transition-[transform,opacity,visibility] duration-200 ease-out motion-reduce:transition-none",
        !open && "invisible translate-x-[calc(100%+0.75rem)] opacity-0",
      )}
    >
      <header className="flex shrink-0 items-center gap-3 border-b border-surface-border p-4">
        <div className="grid size-9 shrink-0 place-items-center rounded-xl bg-ai/15 text-ai-text">
          <Bot aria-hidden="true" className="size-5" />
        </div>
        <div className="min-w-0 flex-1">
          <h2 id={`${id}-title`} className="text-sm font-semibold text-copy-primary">AI Workspace</h2>
          <p className="text-xs text-copy-muted">Collaborate with Archflow</p>
        </div>
        <Button type="button" size="icon-sm" variant="ghost" aria-label="Close AI Workspace" onClick={onClose}>
          <X aria-hidden="true" />
        </Button>
      </header>
      <Tabs defaultValue="architect" className="min-h-0 flex-1 gap-0">
        <TabsList aria-label="AI Workspace views" className="mx-4 mt-3 flex w-auto shrink-0 bg-subtle">
          <TabsTrigger value="architect" className={tabClass}>AI Architect</TabsTrigger>
          <TabsTrigger value="specs" className={tabClass}>Specs</TabsTrigger>
        </TabsList>
        <TabsContent value="architect" className="flex min-h-0 flex-col data-[state=inactive]:hidden">
          <div ref={chatLog} role="log" aria-label="Architecture chat" className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-4">
            {messages.length ? messages.map(({ role, text }, index) => (
              <p key={index} className={cn(
                "max-w-[88%] rounded-xl px-3 py-2 text-sm wrap-anywhere whitespace-pre-wrap",
                role === "user" ? "self-end border-2 border-brand/50 bg-accent-dim text-copy-primary" : "self-start border border-surface-border bg-elevated text-ai-text",
              )}>
                <span className="sr-only">{role === "user" ? "You. " : "Archflow. "}</span>
                {text}
              </p>
            )) : (
              <div className="m-auto grid w-full max-w-65 justify-items-center gap-3 py-2 text-center">
                <Bot aria-hidden="true" className="size-7 text-ai-text" />
                <p className="text-sm text-copy-secondary">Describe a system you want to design.</p>
                <div className="flex flex-wrap justify-center gap-2">
                  {prompts.map((prompt) => (
                    <Button key={prompt} type="button" variant="ghost" size="sm" className="rounded-full bg-subtle text-ai-text" onClick={() => {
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
          <form className="grid shrink-0 gap-2 border-t border-surface-border p-4" onSubmit={(event) => {
            event.preventDefault();
            submitPrompt();
          }}>
            <Textarea
              ref={composer}
              aria-label="Architecture prompt"
              placeholder="Describe your system"
              className="min-h-[72px] max-h-[160px] resize-none overflow-y-auto"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
                  event.preventDefault();
                  event.currentTarget.form?.requestSubmit();
                }
              }}
            />
            <Button type="submit" size="sm" className="justify-self-end bg-ai text-white hover:bg-ai/85" disabled={!draft.trim()}>
              <ArrowUp aria-hidden="true" />
              Send
            </Button>
          </form>
        </TabsContent>
        <TabsContent value="specs" className="min-h-0 overflow-y-auto p-4">
          <Button type="button" size="sm" className="bg-ai text-white hover:bg-ai/85" onClick={() => setShowSpecNotice(true)}>
            <FileText aria-hidden="true" />
            Generate Spec
          </Button>
          {showSpecNotice && <p role="status" className="mt-2 text-xs text-copy-muted">Spec generation is coming in a later update.</p>}
          <article className="mt-3 flex items-start gap-3 rounded-xl border border-surface-border bg-elevated p-3">
            <FileText aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-ai-text" />
            <div className="min-w-0 flex-1">
              <h3 className="font-medium text-copy-primary">Demo architecture spec</h3>
              <p className="mt-1 text-xs text-copy-muted">An example overview of services, data flow, and deployment.</p>
            </div>
            <Button type="button" variant="ghost" size="icon-sm" aria-label="Download demo spec" disabled>
              <Download aria-hidden="true" />
            </Button>
          </article>
        </TabsContent>
      </Tabs>
    </aside>
  );
}
