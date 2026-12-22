import { Suspense } from "react";

import { ProtectedEditor } from "@/components/editor/protected-editor";

async function Workspace({ params }: PageProps<"/editor/[projectId]">) {
  const { projectId } = await params;
  return <ProtectedEditor projectId={projectId} />;
}

export default function WorkspacePage(props: PageProps<"/editor/[projectId]">) {
  return (
    <Suspense fallback={null}>
      <Workspace {...props} />
    </Suspense>
  );
}
