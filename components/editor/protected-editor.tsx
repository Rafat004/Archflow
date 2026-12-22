import { notFound } from "next/navigation";

import { EditorShell } from "@/components/editor/editor-shell";
import { getEditorProjects } from "@/lib/projects";

export async function ProtectedEditor({ projectId }: { projectId?: string }) {
  const lists = await getEditorProjects();
  if (!projectId) return <EditorShell {...lists} />;

  const project = [...lists.ownedProjects, ...lists.sharedProjects].find(
    (entry) => entry.id === projectId,
  );
  if (!project) notFound();

  return (
    <EditorShell {...lists} activeProjectId={project.id}>
      <h1 className="break-words p-6 text-xl font-semibold">{project.name}</h1>
    </EditorShell>
  );
}
