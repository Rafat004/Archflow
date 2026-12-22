# Progress Tracker

Update this file after every meaningful implementation change.

## Current Phase

- Base canvas complete.

## Current Goal

- Render the workspace canvas and synchronize its nodes and edges through Liveblocks.

## Completed

- Configured shadcn/ui with the Radix Nova preset and installed `lucide-react`.
- Generated Button, Card, Dialog, Input, Tabs, Textarea, and ScrollArea with the shadcn CLI.
- Added the reusable `cn()` export in `lib/utils.ts` and verified that it merges conflicting Tailwind classes.
- Mapped Archflow's dark palette, Geist fonts, and radius scale to the shared styles in `app/globals.css`.
- Verified that all seven primitives and a Lucide icon render, the production CSS contains the themed utilities, and the root layout enables dark mode.
- Passed lint and the Next.js production build for the design system.
- Added the fixed-height editor navbar and the sliding Projects sidebar to the root editor page.
- Added My Projects and Shared empty states and the New Project button shell.
- Added reusable editor dialog content for a title, description, and footer actions.
- Passed TypeScript, lint, and the production build for the editor shell.
- Verified in Chrome that the sidebar slides over the workspace, both tabs display their empty states, and the toggle, close button, and Escape key close the sidebar.
- Wired Clerk into the root layout and editor navbar, added the sign-in and sign-up pages, and moved the editor to `/editor`.
- Added default route protection in `proxy.ts` and a server-side session check in the editor. The home route redirects to the editor or sign-in based on session state.
- Verified signed-out redirects and both Clerk forms, including the responsive layout and shared dark-theme colors.
- Passed lint, TypeScript, and the production build for authentication.
- Added the editor home, mock project dialogs, owned project actions, and a mobile sidebar backdrop.
- Passed lint, TypeScript, and the production build for the project dialogs.
- Verified both create buttons, live slug preview, rename autofocus and Enter submission, destructive delete, shared-project action visibility, and mobile backdrop dismissal in Chrome.
- Added the Prisma project and collaborator models and applied the first migration to the configured PostgreSQL database. The deployed schema matches the Prisma models.
- Added the Prisma singleton with direct PostgreSQL and Accelerate URL support. Verified read-only queries through the PostgreSQL adapter and confirmed that development reloads reuse the client.
- Verified typed queries and transactions, Prisma generation, lint, and the production build.
- Added project list, create, rename, and delete routes. Verified owner scoping and mutation permissions against PostgreSQL in a rolled-back test transaction.
- Verified that all four production routes return JSON `401` without a Clerk session. Lint, TypeScript, and the production build passed.
- Replaced mock project state with server-loaded owned and shared lists and linked projects to their workspace routes.
- Connected create, rename, and delete through `hooks/use-project-actions.ts`. The room preview matches the stored project ID and stays stable across renames.
- Verified navigation, refresh, and active workspace deletion in Chrome. Passed lint, TypeScript, and the production build.
- Built the server-rendered `/editor/[roomId]` workspace. Shared project access logic handles owners and verified collaborator emails. Missing and inaccessible projects render the same `AccessDenied` view.
- Added the project name to the workspace navbar, a disabled Share action, a toggleable AI sidebar placeholder, and a canvas placeholder that fills the available space. The Projects sidebar highlights the active room.
- Enabled the workspace Share dialog. Owners can grant or revoke access by email and copy the project link. Collaborators can view the list.
- Added authenticated collaborator routes and verified membership checks, owner-only mutations, and Clerk profile enrichment with an email-only fallback.
- Typed Liveblocks cursor presence, thinking state, and user metadata. Added a cached Node client and deterministic cursor colors.
- Added `POST /api/liveblocks-auth` to check Clerk authentication and project membership before creating or reusing a private room and issuing a token scoped to that project ID.
- Replaced the workspace placeholder with a Liveblocks-backed React Flow canvas. Added the room loading state, connection fallback, minimap, dot grid, and shared node and edge types.
- Verified that hosted Liveblocks updates reach the canvas and that dragging nodes, drawing edges between like handles, and deleting connected nodes sync back to the room.

## In Progress

- None.

## Next Up

- No next feature spec has been selected.

## Open Questions

- None for the base canvas.

## Architecture Decisions

- Archflow's palette lives in `app/globals.css`. The generated primitives use it through shadcn/ui semantic tokens.
- Clerk uses the existing local credentials and defaults to `/sign-in` and `/sign-up` when its standard route variables are unset.
- Project collaborators use the project ID and email as their composite primary key.

## Session Notes

- The [design-system checklist](feature-specs/01-design-system.md#check-when-done) is complete.
- The [editor shell checks](feature-specs/02-editor.md#check-when-done) are complete.
- The [auth feature](feature-specs/03-auth.md) was verified in a signed-out browser. The signed-in account flow has yet to be exercised with a real account.
- The [project dialog checklist](feature-specs/04-project-dialog.md#check-when-done) is complete. Feature 07 replaced the initial mock data.
- The [Prisma checklist](feature-specs/05-prisma.md#check-when-done) is complete. Accelerate client initialization was tested locally. Live queries used the configured direct PostgreSQL connection.
- The [project API checks](feature-specs/06-project-apis.md#check-when-done) are complete. Listing returns owned projects. Invalid names return `400`, non-owner mutations return `403`, and missing projects return `404`. Signed-in identities were simulated for the PostgreSQL tests.
- The [editor home checks](feature-specs/07-wire-editor-home.md#check-when-done) are complete. Chrome used simulated API and router responses. Separate PostgreSQL tests verified project changes and verified-email access with simulated Clerk identities. The transaction was rolled back.
- The [workspace shell checklist](feature-specs/08-editor-workspace-shell.md#check-when-done) is complete. The production server redirected signed-out workspace requests to `/sign-in`. A rolled-back PostgreSQL test covered owner, collaborator, unverified email, missing project, and deleted project cases with simulated Clerk identities. Chrome verified the workspace layout and sidebar controls on desktop and mobile in an isolated harness. Lint, TypeScript, and the production build passed.
- The development server emitted a duplicate dynamic route warning during the rename to `[roomId]`. Removed the empty old folder and restarted Next.js. The regenerated routes contain only `/editor/[roomId]` for the workspace, and a signed-out request redirects to sign-in.
- The [share dialog checklist](feature-specs/09-share-dialog.md#check-when-done) is complete. Chrome used simulated API and clipboard responses. PostgreSQL tests used simulated Clerk sessions and a rolled-back transaction. A live Clerk development lookup verified profile retrieval. The production API returned JSON `401` to signed-out requests. Lint, TypeScript, and the production build passed.
- The [Liveblocks setup](feature-specs/10-liveblocks-setup.md) passed lint, TypeScript, and the production build. The production route returned `401` when signed out. A local Liveblocks server and rolled-back PostgreSQL transaction verified token issuance, room reuse, metadata, and access revocation with simulated Clerk sessions. The local Windows server returned an error on its first room request after creating the room record. A retry succeeded and reused that record.
- The [base canvas checklist](feature-specs/11-base-canvas.md#check-when-done) is complete. Chrome verified the loading state, connection error fallback, blank canvas, and two-way graph sync through a temporary hosted Liveblocks room. The browser harness simulated workspace authentication. The test room was cleaned up. Lint, TypeScript, and the production build passed.
