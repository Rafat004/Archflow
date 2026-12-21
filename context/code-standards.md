# Code Standards

## General

- Keep modules small and single-purpose.
- Fix root causes.
- Give each component or route a single responsibility.
- Respect the system boundaries defined in [architecture.md](architecture.md).

## TypeScript

- Strict mode is required throughout the project.
- Use explicit interfaces or narrowly scoped types to avoid `any`.
- Validate unknown external input at system boundaries before trusting it.
- Use `interface` for object contracts.

## Next.js

- Default to React Server Components.
- Add `"use client"` only when the component needs browser interactivity, client-side hooks, or real-time state.
- Keep route handlers focused on a single responsibility.
- Run long-running work in background tasks.

## Styling

- Use the CSS custom property tokens defined in [globals.css](../app/globals.css) for colors. Avoid raw Tailwind palette classes and hardcoded hex values in components.
- Reference tokens through their Tailwind utility names, such as `bg-base`, `text-copy-primary`, `border-surface-border`, and `text-brand`.
- Follow the border radius scale in [ui-context.md](ui-context.md). Use `rounded-xl` for small elements and `rounded-2xl` for cards and panels.

## API Routes

- Validate and parse request input before running business logic.
- Enforce authentication and project ownership checks before any mutation.
- Return consistent, predictable response shapes.
- Keep route handlers thin by moving complex logic into shared modules or background tasks.

## Data and Storage

- Store project metadata and relationships in PostgreSQL via Prisma.
- Store canvas snapshots and generated specs in Vercel Blob. Store only their blob URL references in Prisma.
- Keep large generated content in blob storage.
- Store task run records as relational data. Verify ownership and run IDs before issuing tokens.

## File Organization

- `lib/` contains shared infrastructure, including the Prisma client, authentication helpers, and utilities.
- `trigger/` contains durable background tasks and AI workflows.
- `components/` contains UI composition. Keep business logic in the modules that own it.
- `app/api/` contains route handlers for authentication, task triggering, and persistence.
- Name files after their responsibilities.
