import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";

export function EditorHome({ onCreate }: { onCreate: (trigger: HTMLButtonElement) => void }) {
  return (
    <div className="grid min-h-full place-items-center px-6 py-10 text-center">
      <div className="max-w-lg">
        <h1 className="text-2xl font-semibold tracking-tight text-copy-primary">
          Create a project or open an existing one
        </h1>
        <p className="mt-3 text-sm text-copy-secondary">
          Start a new architecture workspace, or choose a project from the sidebar.
        </p>
        <Button type="button" className="mt-6" onClick={(event) => onCreate(event.currentTarget)}>
          <Plus aria-hidden="true" data-icon="inline-start" />
          New Project
        </Button>
      </div>
    </div>
  );
}
