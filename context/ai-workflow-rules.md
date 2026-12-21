# AI Workflow Rules

## Approach

Build Archflow incrementally using a spec-driven workflow. The context files define what to build, how to build it, and the current implementation status. Use those specifications to guide implementation.

## Scoping Rules

- Work on one feature unit or subsystem at a time.
- Prefer small, verifiable increments over large speculative changes.
- Keep implementation steps within a single system boundary when the work is unrelated across boundaries.

## When to Split Work

Split implementation steps that combine any of the following.

- UI changes and background task changes
- Real-time canvas state and database persistence
- Multiple unrelated API routes
- Behavior that the context files leave undefined

Split any change that cannot be verified end to end quickly.

## Handling Missing Requirements

- Implement product behavior defined in the context files.
- If a requirement is ambiguous, resolve it in the relevant context file before implementing it.
- If a requirement is missing, add it as an open question in [progress-tracker.md](progress-tracker.md) before continuing.

## Protected Foundation Components

Keep generated third-party foundation components at their defaults so they stay reusable. Modify them only when the task explicitly requires it. This applies to the following.

- `components/ui/*` (shadcn/ui components)
- Third-party library internals

Implement project-specific styling, layout changes, and feature logic in app-level components.

## Keeping Docs in Sync

Update the relevant context file when implementation changes any of the following.

- System architecture or boundaries
- Storage model decisions
- Code conventions or standards
- Feature scope

Record the current implementation state in the progress tracker.

## Before Moving to the Next Unit

1. The current unit works end to end within its defined scope.
2. The implementation preserves the invariants defined in [architecture.md](architecture.md).
3. [progress-tracker.md](progress-tracker.md) reflects the completed work.
