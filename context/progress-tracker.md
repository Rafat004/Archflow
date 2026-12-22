# Progress Tracker

Update this file after every meaningful implementation change.

## Current Phase

- Features 14 through 18 complete.

## Current Goal

- Support collaborative node editing, custom edges, canvas controls, and starter diagrams.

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
- Added six draggable shape presets. Drops create shared `canvasNode` nodes with the preset dimensions, an empty label, and the neutral color. Button activation places the chosen preset at the viewport center.
- Registered a bordered rectangle renderer with a centered label and connection handles. Preserved the viewport on a first drop into an empty room.
- Rendered the six stored node shapes using CSS and scalable SVG outlines. Kept centered labels and connection handles, and highlighted selected borders.
- Added a translucent preview that uses the preset dimensions, follows the cursor, and clears on drop or cancellation.
- Added minimum-size node resizing and inline labels. Chrome verified selection, resizing, live label updates, and Escape in a temporary Liveblocks room.
- Added the selected node color toolbar. Chrome verified all eight swatches, the active swatch, and synchronized fill and text colors.
- Added four-sided connections and custom right-angle edges with arrows, wider hit areas, and inline labels. Chrome checked loose connections, edge labels, and shared updates. The production build passed.
- Added animated zoom and fit controls, shared undo and redo, and canvas shortcuts that skip editable fields. Removed the minimap. Chrome verified zoom and history actions.
- Added Microservices, CI/CD pipeline, and Event-driven system templates with lightweight diagram previews. Imports append beside existing content with fresh IDs and can be undone as one action.

## In Progress

- None.

## Next Up

- No next feature spec has been selected.

## Open Questions

- None for features 14 through 18.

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
- The [shape panel checklist](feature-specs/12-shape-panel.md#check-when-done) is complete. Chrome verified all six drag payloads, drop placement on a zoomed canvas, shared node data, rejection of invalid dimensions, and keyboard insertion. The browser harness simulated workspace authentication and used a temporary hosted Liveblocks room that was cleaned up. Lint, TypeScript, and the production build passed.
- The [node shape checklist](feature-specs/13-node-shape.md#check-when-done) is complete. Chrome verified all six outlines, SVG scaling, selected borders, and preview positioning and cleanup. Saved nodes reloaded with their stored shapes in a temporary hosted Liveblocks room using simulated workspace authentication. Lint, TypeScript, and the production build passed.
- The checklists for [node editing](feature-specs/14-node-editing.md), [node colors](feature-specs/15-nodes-color-toolbar.md), [edges](feature-specs/16-edge-behaviour.md), [canvas controls](feature-specs/17-canvas-ergonomics.md), and [starter templates](feature-specs/18-starter-template.md) are complete. Chrome verified the integrated interactions against temporary hosted Liveblocks rooms with simulated workspace authentication. Template checks covered both empty and occupied canvases. The temporary rooms were cleaned up. Lint, TypeScript, and the final production build passed.
