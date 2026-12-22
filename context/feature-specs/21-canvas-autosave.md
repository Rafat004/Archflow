Add manual saving and loading for the collaborative canvas. Clicking Save stores the canvas JSON in Vercel Blob and records the blob URL on the Prisma project. Liveblocks continues to synchronize the active room.

## What to Install

- `@vercel/blob`

## Implementation

1. Check the existing project schema.
   - review `prisma/models/project.prisma`
   - add or reuse a field for the canvas blob URL (`canvasJsonPath`)
   - keep Prisma responsible for metadata only

2. Add canvas save/load API routes.

   Create: `PUT /api/projects/[projectId]/canvas`
   This route should:
   - verify authentication and project access (owner or collaborator)
   - receive the latest canvas JSON
   - upload the JSON to Vercel Blob (`canvas/{projectId}.json`)
   - store the returned blob URL on the matching Prisma project record

   Create: `GET /api/projects/[projectId]/canvas`
   This route should:
   - verify authentication and project access (owner or collaborator)
   - read the project's saved blob URL from Prisma
   - fetch the saved canvas JSON from Vercel Blob
   - return the canvas state to the editor

3. Add a manual save hook in the `hooks/` folder.
   - submit the current nodes and edges when the user clicks Save
   - save through the canvas API route
   - track the saving, saved, and error states

4. Load saved canvas state in the editor.
   - when the editor loads, check if the Liveblocks room has any existing nodes or edges
   - if the room is empty and the project has a saved canvas blob URL, fetch and load the saved canvas state
   - if the room already has nodes or edges, skip the load entirely to avoid overwriting active collaboration

5. Add a small save status indicator in the editor Save button.
   - show `saving`, `saved`, or `error` states
   - allow triggering a manual save on click

## Storage Pattern

- Prisma stores project metadata and the canvas blob URL.
- Vercel Blob stores the actual canvas JSON.

## Scope Limits

- don't store full canvas JSON inside PostgreSQL/Prisma
- don't overwrite a non-empty Liveblocks room on load
- don't add AI generation or spec persistence yet
- don't change node, edge, or sidebar UI behavior beyond the Save button status

## Check When Done

- [x] `@vercel/blob` is installed.
- [x] `PUT` and `GET` `/api/projects/[projectId]/canvas` enforce auth and project membership.
- [x] Save sends a snapshot only when activated and tracks `saving`, `saved`, and `error` states.
- [x] Saved canvas JSON loads into an empty room without overwriting active collaboration.
- [x] Prisma stores only metadata and the blob URL. The Vercel Blob API stores the canvas JSON.
- [x] Save button displays the current save status.
- [x] `npm run build` passes without type errors.
- [ ] Verify hosted writes and reads with a private store token. The current local token is for a public store.
