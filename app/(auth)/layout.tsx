import { Workflow } from "lucide-react";
import type { ReactNode } from "react";

import { ArchitectureIllustration } from "@/components/editor/architecture-illustration";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="studio-backdrop grid min-h-dvh lg:grid-cols-2">
      <section className="hidden items-center border-r border-surface-border bg-surface/25 px-10 py-10 lg:flex xl:px-20">
        <div className="studio-appear mx-auto w-full max-w-xl space-y-6">
          <div className="flex items-center gap-2 font-heading text-xl font-black">
            <span className="grid size-9 place-items-center rounded-xl bg-brand text-background">
              <Workflow aria-hidden="true" className="size-5" strokeWidth={2.6} />
            </span>
            Archflow
          </div>
          <h1 className="text-5xl leading-[0.98] font-black tracking-[-0.05em] text-copy-primary xl:text-6xl">
            Design software systems <span className="text-brand">together.</span>
          </h1>
          <p className="max-w-sm text-sm leading-relaxed text-copy-secondary">Start with a prompt, refine the architecture on a shared canvas, and export a technical spec.</p>
          <ArchitectureIllustration />
        </div>
      </section>
      <div className="grid min-w-0 place-items-center px-4 py-6 lg:px-8">
        {children}
      </div>
    </main>
  );
}
