import { Workflow } from "lucide-react";
import type { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <main className="grid min-h-dvh bg-base lg:grid-cols-2">
      <section className="hidden items-center border-r border-surface-border bg-surface px-12 py-10 lg:flex xl:px-20">
        <div className="mx-auto w-full max-w-sm">
          <div className="mb-5 flex items-center gap-2 text-sm font-semibold text-copy-primary">
            <Workflow aria-hidden="true" className="size-5 text-brand" />
            Archflow
          </div>
          <h1 className="text-2xl font-semibold tracking-tight text-copy-primary">
            Design software systems together.
          </h1>
          <ul className="mt-5 list-disc space-y-2 pl-4 text-sm text-copy-secondary">
            <li>Generate a system design from a prompt.</li>
            <li>Refine the architecture on a shared canvas.</li>
            <li>Export the design as a Markdown specification.</li>
          </ul>
        </div>
      </section>
      <div className="grid min-w-0 place-items-center px-4 py-6 lg:px-8">
        {children}
      </div>
    </main>
  );
}
