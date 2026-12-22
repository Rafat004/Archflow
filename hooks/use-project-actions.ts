"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import { projectRoomId } from "@/lib/project-room-id";
import type { ProjectSummary } from "@/lib/projects";

type ProjectDialog =
  | { type: "create"; suffix: string; trigger: HTMLButtonElement }
  | { type: "rename" | "delete"; project: ProjectSummary; trigger: HTMLButtonElement };

function newSuffix() {
  return crypto.randomUUID().replaceAll("-", "").slice(0, 12);
}

export function useProjectActions(activeProjectId?: string) {
  const router = useRouter();
  const [dialog, setDialog] = useState<ProjectDialog | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  const projectName = name.trim();
  const roomId = dialog?.type === "create" ? projectRoomId(projectName, dialog.suffix) : "";
  const canSubmit = !!dialog && !isPending &&
    (dialog.type === "delete" || (dialog.type === "create" ? !!roomId : !!projectName));

  function openCreate(trigger: HTMLButtonElement) {
    setError("");
    setName("");
    setDialog({ type: "create", suffix: newSuffix(), trigger });
  }

  function openProjectAction(
    type: "rename" | "delete",
    project: ProjectSummary,
    trigger: HTMLButtonElement,
  ) {
    setError("");
    setName(project.name);
    setDialog({ type, project, trigger });
  }

  function closeDialog() {
    if (!isPending) setDialog(null);
  }

  function submit() {
    if (!dialog || !canSubmit) return;
    setError("");
    startTransition(async () => {
      try {
        const path = dialog.type === "create"
          ? "/api/projects"
          : `/api/projects/${encodeURIComponent(dialog.project.id)}`;
        const response = await fetch(path, dialog.type === "delete" ? { method: "DELETE" } : {
          method: dialog.type === "create" ? "POST" : "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: projectName,
            suffix: dialog.type === "create" ? dialog.suffix : undefined,
          }),
        });

        if (dialog.type === "create" && response.status === 409) {
          setDialog({ ...dialog, suffix: newSuffix() });
          setError("That room ID was taken. Try again with the new ID.");
          return;
        }
        if (!response.ok) {
          setError(response.status === 401 ? "Sign in again to continue." :
            `Could not ${dialog.type} this project. Please try again.`);
          return;
        }

        if (dialog.type === "create") {
          router.push(`/editor/${encodeURIComponent(roomId)}`);
        } else if (dialog.type === "delete" && activeProjectId === dialog.project.id) {
          router.replace("/editor");
        } else {
          router.refresh();
        }
        setDialog(null);
      } catch {
        setError("Could not reach the server. Please try again.");
      }
    });
  }

  return {
    dialog, name, setName, roomId, error, isPending, canSubmit,
    openCreate, openProjectAction, closeDialog, submit,
  };
}
