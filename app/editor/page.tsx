import { Suspense } from "react";

import { ProtectedEditor } from "@/components/editor/protected-editor";

export default function EditorPage() {
  return (
    <Suspense fallback={null}>
      <ProtectedEditor />
    </Suspense>
  );
}
