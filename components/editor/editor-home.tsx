import { ArrowUpRight, Network, Plus, UsersRound } from "lucide-react";
import Link from "next/link";

import { ArchitectureIllustration } from "@/components/editor/architecture-illustration";
import { Button } from "@/components/ui/button";
import type { ProjectLists } from "@/lib/projects";

export function EditorHome({ ownedProjects, sharedProjects, onCreate }: ProjectLists & { onCreate: (trigger: HTMLButtonElement) => void }) {
  const projects = [
    ...ownedProjects.map((project) => ({ ...project, shared: false })),
    ...sharedProjects.map((project) => ({ ...project, shared: true })),
  ];
  return (
    <div className="studio-appear mx-auto flex min-h-full w-full max-w-7xl flex-col gap-9 px-4 py-8 sm:px-8 lg:gap-12 lg:py-14">
      <section className="grid items-center gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:gap-12">
        <div>
          <h1 className="font-heading text-[clamp(2.7rem,6.5vw,5.4rem)] leading-[0.98] font-black tracking-[-0.06em]">
            Design your <br className="hidden sm:block" />next <span className="text-brand">system.</span>
          </h1>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-copy-secondary sm:text-base">
            Sketch an architecture, build it together, and turn the canvas into a technical spec.
          </p>
          <Button type="button" className="lift-button mt-6 h-11 gap-2 rounded-xl px-4 text-base" onClick={(event) => onCreate(event.currentTarget)}>
            <Plus aria-hidden="true" />
            New Project
          </Button>
        </div>
        <ArchitectureIllustration />
      </section>
      <section aria-labelledby="home-projects-title">
        <h2 id="home-projects-title" className="mb-3 text-2xl font-black tracking-tight">Projects</h2>
        {projects.length ? (
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {projects.map(({ id, name, shared }) => {
              const Icon = shared ? UsersRound : Network;
              return (
                <li key={id} className="min-w-0">
                  <Link
                    href={`/editor/${encodeURIComponent(id)}`}
                    prefetch={false}
                    className="glass-panel group flex items-center gap-3 rounded-2xl border border-surface-border p-3 hover:border-ai-text/60 focus-visible:outline-2 focus-visible:outline-brand motion-safe:transition-[translate,border-color] motion-safe:hover:-translate-y-0.5"
                  >
                    <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${shared ? "bg-peach/15 text-peach" : "bg-ai/25 text-ai-text"}`}>
                      <Icon aria-hidden="true" className="size-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-heading font-extrabold" title={name}>{name}</span>
                      <span className="block text-xs text-copy-muted">{shared ? "Shared with you" : "Your project"}</span>
                    </span>
                    <ArrowUpRight aria-hidden="true" className="size-4 shrink-0 text-copy-muted group-hover:text-brand" />
                  </Link>
                </li>
              );
            })}
          </ul>
        ) : (
          <p className="rounded-2xl border border-dashed border-surface-border bg-surface/45 px-4 py-5 text-sm text-copy-muted">
            Your projects will appear here once you create one or someone shares one with you.
          </p>
        )}
      </section>
    </div>
  );
}
