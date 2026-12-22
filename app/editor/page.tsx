import { Suspense } from "react";

import { EditorShell } from "@/components/editor/editor-shell";
import { getProjectIdentity } from "@/lib/project-access";
import { getEditorProjects } from "@/lib/projects";

async function EditorHomeContent() {
  const identity = await getProjectIdentity();
  const lists = await getEditorProjects(identity);
  return <EditorShell {...lists} />;
}

export default function EditorPage() {
  return (
    <Suspense fallback={null}>
      <EditorHomeContent />
    </Suspense>
  );
}
