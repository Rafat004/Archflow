import { auth } from "@clerk/nextjs/server";
import { BlobNotFoundError, BlobPreconditionFailedError, get, head, put } from "@vercel/blob";

import { readCanvasSnapshot } from "@/lib/canvas-snapshot";
import { getAccessibleProject, projectAccessFilter, readProjectIdentity } from "@/lib/project-access";
import { prisma } from "@/lib/prisma";

type CanvasRoute = RouteContext<"/api/projects/[projectId]/canvas">;
const snapshotHeaders = { "Cache-Control": "private, no-store", "Content-Type": "application/json" };
const maxSnapshotBytes = 4 * 1024 * 1024;

async function authorizedProject({ params }: CanvasRoute) {
  const { userId } = await auth();
  if (!userId) return { error: Response.json({ error: "Unauthorized" }, { status: 401 }) };
  const { projectId } = await params;
  const identity = await readProjectIdentity(userId);
  const project = await getAccessibleProject(projectId, identity);
  if (!project) return { error: Response.json({ error: "Forbidden" }, { status: 403 }) };
  return { project, identity };
}

export async function GET(_request: Request, context: CanvasRoute) {
  const access = await authorizedProject(context);
  if (access.error) return access.error;
  if (!access.project.canvasJsonPath) return Response.json(null, { headers: snapshotHeaders });

  try {
    const blob = await get(access.project.canvasJsonPath, { access: "private", useCache: false });
    if (blob?.statusCode !== 200) return Response.json({ error: "Saved canvas not found." }, { status: 404 });
    return new Response(blob.stream, { headers: snapshotHeaders });
  } catch {
    return Response.json({ error: "Could not load the saved canvas." }, { status: 502 });
  }
}

export async function PUT(request: Request, context: CanvasRoute) {
  const access = await authorizedProject(context);
  if (access.error) return access.error;
  if (Number(request.headers.get("content-length")) > maxSnapshotBytes) {
    return Response.json({ error: "Canvas snapshot is too large." }, { status: 413 });
  }

  const body = await request.text().catch(() => "");
  if (new TextEncoder().encode(body).byteLength > maxSnapshotBytes) {
    return Response.json({ error: "Canvas snapshot is too large." }, { status: 413 });
  }
  let input: unknown;
  try {
    input = JSON.parse(body);
  } catch {
    return Response.json({ error: "Invalid canvas JSON." }, { status: 400 });
  }
  const snapshot = readCanvasSnapshot(input);
  if (!snapshot) return Response.json({ error: "Invalid canvas snapshot." }, { status: 400 });

  const { project, identity } = access;
  const pathname = `canvas/${project.id}.json`;
  try {
    const previous = await head(pathname).catch((error: unknown) => {
      if (error instanceof BlobNotFoundError) return null;
      throw error;
    });
    const blob = await put(pathname, JSON.stringify(snapshot), {
      access: "private",
      contentType: "application/json",
      addRandomSuffix: false,
      ...(previous && { ifMatch: previous.etag, allowOverwrite: true }),
    });
    if (project.canvasJsonPath !== blob.url) {
      const update = await prisma.project.updateMany({
        where: { id: project.id, ...projectAccessFilter(identity) },
        data: { canvasJsonPath: blob.url },
      });
      if (!update.count) return Response.json({ error: "Forbidden" }, { status: 403 });
    }
    return new Response(null, { status: 204, headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    if (error instanceof BlobPreconditionFailedError) {
      return Response.json({ error: "The canvas was saved concurrently. Try again." }, { status: 409 });
    }
    return Response.json({ error: "Could not save the canvas." }, { status: 502 });
  }
}
