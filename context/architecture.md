# Architecture Context

## Stack

| Layer | Technology | Role |
| --- | --- | --- |
| Framework | Next.js 16 + TypeScript | Full-stack application with server and client boundaries |
| UI | Tailwind CSS + shadcn/ui | Component composition and styling |
| Auth | Clerk | User identity and route protection |
| Database | Prisma + PostgreSQL | Relational metadata for projects, collaborators, specs, and task runs |
| Canvas | Liveblocks + React Flow | Real-time canvas collaboration, presence, and cursors |
| Background tasks | Trigger.dev | Durable AI generation workflows |
| Artifact storage | Vercel Blob | Canvas snapshots and generated Markdown specs |

## System Boundaries

- `app/api/` handles authenticated requests, input validation, ownership checks, task triggering, and persistence.
- `trigger/` contains long-running background jobs for AI design and spec generation.
- `lib/` contains shared infrastructure, including the Prisma client, access control helpers, and utilities.
- `components/` contains UI composition for canvas surfaces, sidebars, dialogs, and interactive elements.
- `prisma/` contains the database schema and generated client output.
- `data/` is the legacy local directory. Store new artifacts in Vercel Blob.

## Storage Model

- PostgreSQL stores project and spec records, ownership, collaborator relationships, and task run records.
- Use `sslmode=verify-full` in `DATABASE_URL` for direct connections to hosted PostgreSQL so the client verifies the server certificate and hostname.
- Vercel Blob stores and serves canvas snapshots at `canvas/{projectId}.json` and generated Markdown specs at `specs/{projectId}/{specId}.md`.
- The database stores blob URLs in `canvasJsonPath` for canvas snapshots and `filePath` for generated specs. Spec records link back to their project.
- Save canvas JSON through the membership-checked API when a user clicks Save. For local development, point `BLOB_READ_WRITE_TOKEN` at a private Blob store. Restore a saved canvas only when the active Liveblocks graph is empty.
- A `TaskRun` links each design run ID to its requesting user and project. Only that user can request a read token for the run, and they must still have project access.

## Auth and Collaboration Model

- Every project has one owner, identified by a Clerk user ID.
- The editor matches collaborator records against verified Clerk email addresses, ignoring case.
- Workspaces use `/editor/[roomId]`. The room ID is the project ID. Editor creation uses a name slug and random suffix. Requests without a suffix retain Prisma's default ID.
- The server checks project membership before rendering the workspace. Missing and inaccessible projects show the same access-denied screen.
- Projects can include additional collaborators.
- Only authenticated users can access protected routes.
- Only the project owner or a collaborator can mutate project resources.
- Renaming or deleting a project and managing its collaborator list require project ownership. Owners and collaborators can view the list.
- Sharing grants access by verified email. Collaborator profiles are read from Clerk when available. Project links still require membership.
- Verify project membership before issuing a Liveblocks access token scoped to one room. Rooms are private and created on demand. The server reads its Liveblocks credentials from `LIVEBLOCKS_SECRET_KEY`.
- The canvas connects to the authorized project room from the client. React Flow reads and writes the shared graph through Liveblocks Storage.

## Starter System Designs

- Store prebuilt templates in the codebase as static canvas snapshots.
- Load templates into the active Liveblocks room when a user imports one.
- Import each diagram as a single undoable change. Use fresh node and edge IDs and place the diagram beside existing content.
- Support imports at canvas creation and at any time from within the editor.
- Use the same node and edge schema for templates and user-created canvases.

## AI Design Generation

- Design and specification generation use OpenRouter's free Nemotron 3.5 Super VL model (`nvidia/nemotron-3.5-super-vl:free`). Requests cap the prompt, completion, and request prices at zero.
- The design API checks project membership and queues the Trigger.dev task. The project ID is also the Liveblocks room ID.
- The task requests a structured canvas plan, validates the result against the canvas action schema, and applies it through Liveblocks React Flow. New nodes use preset sizes and appear in a spaced grid beside existing nodes.
- The sidebar and canvas share a single Liveblocks room connection. Liveblocks persists chat in `ai-chat` and progress in `ai-status-feed`. The canvas also displays legacy progress from Storage. The agent uses the same ephemeral cursor and thinking fields as the other canvas participants.
- The sidebar sends user messages through the authenticated chat API and subscribes to its Trigger.dev run with a run-scoped public token. Completion messages have a stable ID per run so the worker and sidebar can both publish the result safely.
- For local development, configure `TRIGGER_SECRET_KEY`, `OPENROUTER_API_KEY`, and `LIVEBLOCKS_SECRET_KEY` in `.env.local`. Authenticate the Trigger.dev CLI and use `npm run dev:trigger` to start the worker. Set the OpenRouter and Liveblocks keys in the Trigger.dev environment for hosted runs.
- Vercel uses the Trigger.dev production API key to queue runs. Deploy the worker separately to the same Trigger.dev production environment. Run `npx prisma generate` before `npx trigger.dev deploy --env prod --native-build --local-bundle` to bundle the generated Prisma client from the workspace. A run in `PENDING_VERSION` is waiting for an eligible worker version.

## Technical Specifications

- The spec API resolves project access from the room ID, validates the supplied canvas and chat context, and records the queued run as a specification run. Run owners with project access can request a one-hour, single-run read token.
- A Trigger.dev worker uses the same free OpenRouter model to generate Markdown and stores it in private Vercel Blob. PostgreSQL stores only the specification ID, project association, file reference, and creation date.
- Members list, preview, and download specs through the project API. The preview and download handlers check the project association before reading the private file.

## Invariants

1. Run long-lived AI work in background tasks. Request handlers trigger those tasks.
2. Store metadata in the database and large generated artifacts in blob storage.
3. Enforce authentication and project ownership or collaborator permissions at every mutation boundary.
4. Use client components only where browser interactivity or real-time state requires them.
5. Keep the canvas schema consistent across user-created content and imported templates.
