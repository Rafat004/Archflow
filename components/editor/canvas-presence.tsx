import { UserButton } from "@clerk/nextjs";
import { shallow, useFeedMessages, useOthersMapped, useStorage } from "@liveblocks/react";
import { MousePointer2 } from "lucide-react";
import { useViewport } from "@xyflow/react";
import { useState } from "react";

import { AI_STATUS_FEED, designActivitySchema } from "@/types/tasks";

function CollaboratorAvatar({ name, image }: { name: string; image?: string }) {
  const [failedImage, setFailedImage] = useState<string>();
  const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  return (
    <div title={name} role="img" aria-label={name} className="grid size-8 shrink-0 place-items-center overflow-hidden rounded-full bg-subtle text-xs font-semibold text-copy-primary ring-2 ring-base">
      {image && failedImage !== image ? (
        // Clerk supplies the profile URL and the initials cover missing or failed images.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt="" width={32} height={32} referrerPolicy="no-referrer" className="size-full object-cover" onError={() => setFailedImage(image)} />
      ) : initials || "?"}
    </div>
  );
}

export function CanvasParticipants({ userId }: { userId: string }) {
  const participants = useOthersMapped((other) => [other.id, other.info] as const, shallow);
  const collaborators = [...new Map(participants.map(([, participant]) => participant))]
    .filter(([id]) => id && id !== userId);

  return (
    <div role="group" aria-label="Canvas participants" className="absolute top-4 right-4 z-[6] flex items-center gap-2 rounded-full border border-surface-border bg-base/95 p-1.5 shadow-md">
      {collaborators.length > 0 && (
        <>
          <div className="flex -space-x-2">
            {collaborators.slice(0, 5).map(([id, info]) => (
              <CollaboratorAvatar key={id} name={info?.name ?? "Collaborator"} image={info?.avatar} />
            ))}
            {collaborators.length > 5 && (
              <span aria-label={`${collaborators.length - 5} more collaborators`} className="grid size-8 place-items-center rounded-full bg-elevated text-xs text-copy-primary ring-2 ring-base">
                +{collaborators.length - 5}
              </span>
            )}
          </div>
          <span aria-hidden="true" className="h-5 w-px bg-surface-border" />
        </>
      )}
      <UserButton appearance={{ elements: { userButtonAvatarBox: "size-8!" } }} />
    </div>
  );
}

export function CanvasCursors({ userId }: { userId: string }) {
  const cursors = useOthersMapped((other) => [other.id, other.info, other.presence?.cursor, other.presence?.thinking] as const, shallow);
  const { x, y, zoom } = useViewport();

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[5] overflow-hidden">
      {cursors.map(([connectionId, [id, info, cursor, thinking]]) => {
        if (!id || id === userId || !cursor) return null;
        const color = info?.color ?? "var(--accent-primary)";
        return (
          <div key={connectionId} className="absolute top-0 left-0" style={{ transform: `translate(${x + cursor.x * zoom}px, ${y + cursor.y * zoom}px)`, color }}>
            <MousePointer2 fill="currentColor" stroke="var(--bg-base)" strokeWidth={1.5} className="size-5 -translate-x-1 -translate-y-0.5" />
            <span className="absolute top-4 left-3 max-w-40 truncate rounded-md px-1.5 py-0.5 text-xs font-medium text-base" style={{ backgroundColor: color }}>
              {info?.name ?? "Collaborator"}
              {thinking ? " · thinking" : ""}
            </span>
          </div>
        );
      })}
    </div>
  );
}

export function CanvasDesignActivity() {
  const legacyActivity = useStorage((storage) => storage.designActivity);
  const { messages } = useFeedMessages(AI_STATUS_FEED);
  const activity = [
    ...(legacyActivity?.map((entry) => ({ id: `${entry.runId}-${entry.stage}`, message: entry.message })) ?? []),
    ...(messages?.flatMap(({ id, data }) => {
      const entry = designActivitySchema.safeParse(data);
      return entry.success ? [{ id, message: entry.data.message }] : [];
    }) ?? []),
  ].slice(-30);
  const latest = activity.at(-1);
  if (!latest) return null;

  return (
    <details className="absolute top-4 left-4 z-[6] max-w-[min(22rem,60%)] rounded-xl border border-surface-border bg-base/95 text-xs text-copy-secondary shadow-md">
      <summary className="cursor-pointer px-3 py-2">
        <span role="status">{latest.message}</span>
      </summary>
      <ol aria-label="Design activity" className="max-h-48 space-y-2 overflow-y-auto border-t border-surface-border px-3 py-2">
        {activity.map(({ id, message }) => <li key={id}>{message}</li>)}
      </ol>
    </details>
  );
}
