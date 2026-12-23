import { Database, Globe2, Server } from "lucide-react";

const nodes = [
  { label: "Client", Icon: Globe2, className: "border-brand/30 bg-brand/10 text-brand" },
  { label: "API gateway", Icon: Server, className: "border-ai-text/40 bg-ai/20 text-ai-text" },
  { label: "Database", Icon: Database, className: "border-peach/30 bg-peach/10 text-peach" },
];

export function ArchitectureIllustration() {
  return (
    <figure className="glass-panel relative isolate grid min-h-48 content-center overflow-hidden rounded-3xl border border-surface-border px-3 py-7 sm:min-h-60 sm:px-6">
      <div aria-hidden="true" className="diagram-grid absolute inset-0 -z-10" />
      <div aria-hidden="true" className="absolute -top-16 left-1/3 -z-10 size-48 rounded-full bg-ai/35 blur-3xl" />
      <div aria-hidden="true" className="absolute -right-12 -bottom-20 -z-10 size-48 rounded-full bg-peach/15 blur-3xl" />
      <div className="relative mx-auto grid w-full max-w-md grid-cols-3 items-start gap-3 sm:gap-5">
        <div aria-hidden="true" className="diagram-flow absolute inset-x-[16.666%] top-8 -z-10 h-0.5 bg-[repeating-linear-gradient(90deg,var(--accent-ai-text)_0_12px,transparent_12px_24px)] opacity-60" />
        {nodes.map(({ label, Icon, className }) => (
          <div key={label} className="grid justify-items-center gap-2 text-center">
            <div className="grid size-16 place-items-center rounded-2xl bg-surface sm:size-17">
              <div className={`grid size-full place-items-center rounded-2xl border shadow-md ${className}`}>
                <Icon aria-hidden="true" className="size-6 sm:size-7" strokeWidth={2.25} />
              </div>
            </div>
            <span className="font-heading text-xs font-extrabold text-copy-primary sm:text-sm">{label}</span>
          </div>
        ))}
      </div>
      <figcaption className="mt-5 text-center text-xs text-copy-muted">Example architecture</figcaption>
    </figure>
  );
}
