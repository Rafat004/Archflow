import { Lock } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";

export function AccessDenied() {
  return (
    <main className="grid min-h-dvh place-items-center bg-base p-6 text-center">
      <div className="flex max-w-sm flex-col items-center gap-4">
        <Lock aria-hidden="true" className="size-6 text-copy-muted" />
        <h1 className="text-xl font-semibold text-copy-primary">Access denied</h1>
        <p className="text-sm text-copy-secondary">This project is unavailable to you.</p>
        <Link href="/editor" className={buttonVariants({ variant: "outline" })}>
          Back to editor
        </Link>
      </div>
    </main>
  );
}
