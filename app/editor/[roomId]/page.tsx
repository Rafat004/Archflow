import { Suspense } from "react";

import { AccessDenied } from "@/components/editor/access-denied";
import { EditorShell } from "@/components/editor/editor-shell";
import { ProjectCanvas } from "@/components/editor/project-canvas";
import { getAccessibleProject, getProjectIdentity } from "@/lib/project-access";
import { getEditorProjects } from "@/lib/projects";

async function Workspace({ params }: PageProps<"/editor/[roomId]">) {
  const identity = await getProjectIdentity();
  const { roomId } = await params;
  const project = await getAccessibleProject(roomId, identity);
  if (!project) return <AccessDenied />;

  const lists = await getEditorProjects(identity);
  return (
    <EditorShell {...lists} project={{ id: project.id, name: project.name }}>
      <ProjectCanvas roomId={project.id} userId={identity.userId} hasSavedCanvas={!!project.canvasJsonPath} />
    </EditorShell>
  );
}

export default function WorkspacePage(props: PageProps<"/editor/[roomId]">) {
  return (
    <Suspense fallback={null}>
      <Workspace {...props} />
    </Suspense>
  );
}
