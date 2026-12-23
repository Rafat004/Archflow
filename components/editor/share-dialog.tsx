"use client";

import { Link2, Share2 } from "lucide-react";
import { useEffect, useId, useState, useTransition } from "react";

import { EditorDialogContent } from "@/components/editor/editor-dialog-content";
import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import type { ProjectSharing } from "@/lib/project-sharing";

export function ShareDialog({ projectId }: { projectId: string }) {
  const [open, setOpen] = useState(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button type="button" variant="outline" size="sm" className="lift-button lift-button-neutral h-8 rounded-xl sm:h-9 sm:px-3" aria-label="Share project">
          <Share2 aria-hidden="true" />
          <span className="hidden md:inline">Share</span>
        </Button>
      </DialogTrigger>
      <EditorDialogContent title="Share project" description="View who has access to this workspace.">
        {open && <ShareContent projectId={projectId} />}
      </EditorDialogContent>
    </Dialog>
  );
}

async function loadSharing(endpoint: string, signal?: AbortSignal): Promise<ProjectSharing> {
  const response = await fetch(endpoint, { signal, cache: "no-store" });
  if (!response.ok) throw new Error("Could not load collaborators.");
  return response.json();
}

function ShareContent({ projectId }: { projectId: string }) {
  const projectPath = `/editor/${encodeURIComponent(projectId)}`;
  const endpoint = `/api/projects/${encodeURIComponent(projectId)}/collaborators`;
  const emailId = useId();
  const [email, setEmail] = useState("");
  const [sharing, setSharing] = useState<ProjectSharing | null>(null);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [reload, setReload] = useState(0);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    const controller = new AbortController();
    loadSharing(endpoint, controller.signal)
      .then((sharing) => { if (!controller.signal.aborted) setSharing(sharing); })
      .catch(() => { if (!controller.signal.aborted) setError("Could not load collaborators."); });
    return () => controller.abort();
  }, [endpoint, reload]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(timer);
  }, [copied]);

  function changeAccess(method: "POST" | "DELETE", address: string) {
    if (!sharing?.canManage || isPending) return;
    setError("");
    startTransition(async () => {
      try {
        const response = await fetch(endpoint, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ email: address }),
        });
        if (response.status === 400) {
          setError("Enter a valid email address.");
          return;
        }
        if (response.status === 401 || response.status === 403) {
          setSharing(null);
          setError("Your access may have changed. Reload the collaborator list.");
          return;
        }
        if (!response.ok) throw new Error("Access change failed.");
      } catch {
        setError(method === "POST" ? "Could not invite this collaborator." : "Could not remove this collaborator.");
        return;
      }

      if (method === "POST") setEmail("");
      try {
        setSharing(await loadSharing(endpoint));
      } catch {
        setSharing(null);
        setError("Access was updated. Reload the list to see the change.");
      }
    });
  }

  async function copyLink() {
    setError("");
    try {
      await navigator.clipboard.writeText(new URL(projectPath, window.location.origin).href);
      setCopied(true);
    } catch {
      setError("Could not copy the project link.");
    }
  }

  return (
    <div className="grid max-h-[min(65dvh,32rem)] gap-4 overflow-y-auto">
      {sharing?.canManage && (
        <form
          className="grid gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            changeAccess("POST", email);
          }}
        >
          <label htmlFor={emailId} className="font-medium">Email address</label>
          <div className="flex gap-2">
            <Input
              id={emailId}
              type="email"
              autoComplete="email"
              maxLength={254}
              required
              placeholder="name@example.com"
              value={email}
              disabled={isPending}
              onChange={(event) => setEmail(event.target.value)}
            />
            <Button type="submit" disabled={isPending || !email.trim()}>Invite</Button>
          </div>
        </form>
      )}

      <section aria-label="Collaborators" aria-busy={isPending || (!sharing && !error)}>
        <h3 className="mb-2 font-medium">Collaborators</h3>
        {!sharing && !error && <p role="status" className="text-copy-secondary">Loading collaborators…</p>}
        {sharing?.collaborators.length === 0 && <p className="text-copy-secondary">No collaborators yet.</p>}
        {!!sharing?.collaborators.length && (
          <ul className="divide-y divide-surface-border">
            {sharing.collaborators.map(({ email, name, imageUrl }) => (
              <li key={email} className="flex items-center gap-2 py-2">
                {imageUrl && (
                  // Clerk provides the avatar URL. The browser loads it directly from Clerk's CDN.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={imageUrl} alt="" width={32} height={32} referrerPolicy="no-referrer" className="size-8 shrink-0 rounded-full object-cover" />
                )}
                <div className="min-w-0 flex-1 break-all">
                  <p>{name ?? email}</p>
                  {name && <p className="text-xs text-copy-secondary">{email}</p>}
                </div>
                {sharing.canManage && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    disabled={isPending}
                    aria-label={`Remove ${email}`}
                    onClick={() => changeAccess("DELETE", email)}
                  >
                    Remove
                  </Button>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>

      {error && <p role="alert" className="text-error">{error}</p>}
      {!sharing && error && (
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            setError("");
            setReload((count) => count + 1);
          }}
        >
          Retry
        </Button>
      )}
      {sharing?.canManage && (
        <Button type="button" variant="outline" onClick={copyLink} className="justify-self-start">
          <Link2 aria-hidden="true" />
          <span aria-live="polite">{copied ? "Copied!" : "Copy project link"}</span>
        </Button>
      )}
    </div>
  );
}
