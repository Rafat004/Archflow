import { useId, useRef } from "react";

import { EditorDialogContent } from "@/components/editor/editor-dialog-content";
import type { useProjectActions } from "@/hooks/use-project-actions";
import { Button } from "@/components/ui/button";
import { Dialog } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";

interface ProjectDialogsProps {
  controller: ReturnType<typeof useProjectActions>;
  focusFallback: () => void;
}

export function ProjectDialogs({ controller, focusFallback }: ProjectDialogsProps) {
  const { dialog, name, setName, roomId, error, isPending, canSubmit, closeDialog, submit } = controller;
  const formId = useId();
  const nameId = `${formId}-name`;
  const nameRef = useRef<HTMLInputElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  if (!dialog) return null;

  const isCreate = dialog.type === "create";
  const isDelete = dialog.type === "delete";
  const title = isCreate ? "Create Project" : isDelete ? "Delete Project" : "Rename Project";
  const description = isCreate
    ? "Give your new architecture workspace a name."
    : isDelete
      ? `Delete “${dialog.project.name}”? This action cannot be undone.`
      : `Change the name of “${dialog.project.name}”.`;

  return (
    <Dialog open onOpenChange={(open) => { if (!open) closeDialog(); }}>
      <EditorDialogContent
        title={title}
        description={description}
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          (isDelete ? cancelRef.current : nameRef.current)?.focus();
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          if (dialog.trigger.isConnected) dialog.trigger.focus();
          else focusFallback();
        }}
        footerActions={
          <>
            <Button ref={cancelRef} disabled={isPending} type="button" variant="outline" onClick={closeDialog}>
              Cancel
            </Button>
            <Button
              type={isDelete ? "button" : "submit"}
              form={isDelete ? undefined : formId}
              variant={isDelete ? "destructive" : "default"}
              disabled={!canSubmit}
              aria-busy={isPending}
              onClick={isDelete ? submit : undefined}
            >
              {isDelete ? "Delete Project" : isCreate ? "Create Project" : "Save Changes"}
            </Button>
          </>
        }
      >
        {!isDelete && (
          <form
            id={formId}
            className="grid gap-3"
            onSubmit={(event) => {
              event.preventDefault();
              submit();
            }}
          >
            <div className="grid gap-2">
              <label htmlFor={nameId} className="font-medium">Project name</label>
              <Input
                id={nameId}
                ref={nameRef}
                disabled={isPending}
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </div>
            {isCreate && (
              <div className="grid gap-1 text-xs text-copy-secondary">
                <span>Room ID</span>
                <output htmlFor={nameId} className="break-all font-mono text-copy-primary">
                  {roomId || "Add a name with letters or numbers."}
                </output>
              </div>
            )}
          </form>
        )}
        {error && <p role="alert" className="text-sm text-error">{error}</p>}
      </EditorDialogContent>
    </Dialog>
  );
}
