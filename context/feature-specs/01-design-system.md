# Design System

Read [AGENTS.md](../../AGENTS.md) before starting.

Set up Archflow's design system and UI primitives. Install and configure `shadcn/ui`, then add the following components.

- Button
- Card
- Dialog
- Input
- Tabs
- Textarea
- ScrollArea

Use the generated `components/ui/*` files as installed. Apply project-specific styling through theme tokens and app-level components.

Install `lucide-react` for icons. Create `lib/utils.ts` with a reusable `cn()` helper that combines class names and merges conflicting Tailwind utilities.

Ensure the components match the dark theme defined in [UI Context](../ui-context.md). Use the theme tokens in [globals.css](../../app/globals.css).

## Check When Done
- [x] all components import without error
- [x] shadcn/ui is configured and all seven components can be imported.
- [x] `lucide-react` is installed.
- [x] `cn()` is exported from `lib/utils.ts` and merges conflicting Tailwind utilities.
- [x] The components match the Archflow dark theme using the shared tokens and unmodified generated primitives.

