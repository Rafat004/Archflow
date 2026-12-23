# Progress Tracker

Update this file after every meaningful implementation change.

## Current Phase

- AI design generation uses Trigger.dev, OpenRouter's free Nemotron 3.5 Super VL model, and the shared canvas.
- Architecture specifications generate in the background and use private Blob storage.

## Current Goal

- Generate, preview, and download technical specifications from shared canvas designs.

## Completed

- Added the specification task, ownership-scoped run tokens, private Blob persistence, and project-scoped spec listing, preview, and downloads.
- Replaced the demo Specs tab with generation status, saved specifications, a Markdown preview dialog, and download links.
- Added room-scoped chat and progress feeds, with sender and timestamp validation for chat messages.
- Connected the AI Architect composer to Trigger.dev Realtime and the Liveblocks canvas. The worker and sidebar share one completion message per run.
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
- Added workspace participant avatars and live, color-coded cursors. The Clerk account button appears in the canvas participant group for workspaces and in the navbar for the editor home.
- Built the floating AI Workspace with local chat interactions, starter prompts, and a demo Specs tab.
- Added member-only snapshot routes, manual saving from the workspace navbar, and guarded restore for empty rooms.

## In Progress

- The current private Blob credentials were verified with specs. The hosted manual snapshot flow has yet to be rechecked with those credentials.

## Next Up

- No next feature spec has been selected.

## Open Questions

- No open questions for specs 26–28.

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
- Chrome verified [canvas presence](feature-specs/19-presence-avatar-cursors.md), the [AI Workspace shell](feature-specs/20-ai-sidebar-shell.md), and [canvas snapshots](feature-specs/21-canvas-autosave.md) with simulated workspace authentication and a temporary hosted Liveblocks room. Save and restore used simulated Blob responses in Chrome, including an edit arriving during restore.
- Production canvas GET and PUT returned JSON `401` when signed out. A rolled-back PostgreSQL test with a simulated private store covered owner and collaborator access, rejection of non-members, validation, stable blob URLs, and overwrite. The configured public store rejected a private upload. Lint, TypeScript, and the production build passed.
- Removed timer-based snapshot writes. Chrome verified that editing, reopening an active room, and restoring a snapshot sent no background saves. Clicking Save and retrying a failed save submitted the current canvas. The test used a temporary hosted Liveblocks room and simulated snapshot storage. Lint and the production build passed.
- Increased the pointer target on all four node connection handles. Chrome verified all 16 handle pairs using off-center drags. Each edge appeared in both browser clients and retained its chosen endpoints in a temporary Liveblocks room. Lint and the production build passed.
- Allowed HTTPS images from `img.clerk.com` in the Next.js image configuration. Verified the image host match and confirmed that the shared navbar renders the Clerk account button on the editor home only.
- Set `sslmode=verify-full` for the local app and Prisma CLI database connections. A read-only PostgreSQL query from each environment file passed with verified TLS and no SSL mode warning.
- Installed Trigger.dev 4.9.10 and configured the Archflow project reference, task directory, `health-check` task, and `npm run dev:trigger` command. The SDK loaded the configuration and task, and lint and the production build passed. Development worker registration requires CLI sign-in.
- Applied the TaskRun migration and implemented the design trigger and run token routes. A rolled-back PostgreSQL test with simulated Clerk and Trigger.dev verified validation, authorization, ownership, token scopes, and cascade deletion.
- Connected the AI Architect composer to the design task. The worker registered and all seven edit actions passed in a temporary hosted Liveblocks room with simulated Gemini output. Invalid plans left the graph untouched and published a failure status.
- Ran a synthetic prompt on the registered Trigger.dev worker with live Gemini. Verified both generated nodes, their connecting edge, the shared activity history in Liveblocks, and issuance of a run-scoped token.
- Verified prompt submission and the queued response in Chrome using a simulated design endpoint.
- Excluded generated Trigger.dev worker bundles from ESLint. Lint and the production build passed.
- Chrome verified live room chat, malformed-message filtering, the active-run status and disabled composer, Trigger.dev completion, and new Gemini-generated nodes and edges in Liveblocks. The browser fixture simulated Clerk and the Next.js API responses while using the hosted services for run and feed updates.
- Verified the chat and design APIs with hosted Liveblocks and a rolled-back PostgreSQL transaction. The checks covered membership, server-assigned sender names, room-only prompts, run-scoped token responses, and one final message after repeated completion requests.
- Fixed design startup after Prisma schema regeneration by reusing the development singleton only with its matching generated client constructor. Verified replacement of a client without `TaskRun`, then ran the real design route with a simulated Clerk session and live PostgreSQL, Trigger.dev, Gemini, and Liveblocks. Added retry actions for prompts that are already in room chat.
- Chrome verified that retrying a rejected design request sends another design request and leaves a single copy of the user message in Liveblocks. Lint, TypeScript, and the production build passed.
- Fixed the false final-reply warning after successful runs. The sidebar accepts replies already in Liveblocks, and the completion endpoint skips Trigger.dev when the reply exists. Verified completion deduplication, lint, and TypeScript.
- Applied the ProjectSpec and task-kind migration. A live Trigger.dev and Gemini run verified PostgreSQL ownership tracking, private Blob storage, scoped tokens, and project access checks for preview and download. The test used simulated Clerk identities and temporary projects and files.
- Chrome verified canvas and chat submission, list refresh on completion, Markdown rendering, both download links, and Escape dismissal using simulated room and run responses.
- Switched the design and specification tasks to Gemini 3.8 Flash. Lint and TypeScript passed, and the development worker reloaded. Live Gemini probes timed out.
- Confirmed Gemini 3.8 Flash returned `503 UNAVAILABLE` while Flash-Lite answered. Kept 3.8 Flash as the primary model and added a bounded fallback for temporary provider failures in both generation tasks. Verified the live JSON fallback and checked that invalid credentials do not trigger another request. Lint and TypeScript passed.
- Switched both generation tasks to OpenRouter's free Nemotron 3.5 Super VL endpoint with zero-price limits. Synthetic Trigger.dev runs verified canvas updates, the final chat message, and a private Markdown specification linked in PostgreSQL. Removed the unused Google provider. Lint and the production build passed.
- Applied the primary text color directly to the AI Architect prompt field. A local Chrome fixture verified the focused field's text color with the production stylesheet. Lint and the production build passed.
- Refreshed the editor home, canvas controls, project drawer, AI workspace, dialogs, and auth layout with Nunito display type, raised buttons, plum glass surfaces, and reduced-motion support. The home screen links directly to owned and shared projects. Chrome fixtures verified desktop and mobile layout, focus, motion preferences, and the AI prompt color. Lint and the production build passed.
- Traced the Vercel design delay to a Trigger.dev production run in `PENDING_VERSION`. Configured the production design worker's OpenRouter and Liveblocks secrets. The production bundle built and uploaded, but Trigger.dev blocked deployment activation until the account completes its Free tier card verification.
