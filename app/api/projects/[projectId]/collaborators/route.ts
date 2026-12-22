import { auth } from "@clerk/nextjs/server";

import { Prisma } from "@/app/generated/prisma/client";
import { readProjectIdentity } from "@/lib/project-access";
import {
  inviteProjectCollaborator,
  listProjectCollaborators,
  removeProjectCollaborator,
} from "@/lib/project-collaborators";

type CollaboratorsContext = RouteContext<"/api/projects/[projectId]/collaborators">;

export async function GET(_request: Request, { params }: CollaboratorsContext) {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { projectId } = await params;
  const identity = await readProjectIdentity(userId);
  const sharing = await listProjectCollaborators(projectId, identity);
  if (!sharing) return Response.json({ error: "Project not found" }, { status: 404 });

  return Response.json(sharing, { headers: { "Cache-Control": "private, no-store" } });
}

async function readEmail(request: Request) {
  const data: unknown = await request.json().catch(() => null);
  if (!data || typeof data !== "object" || !("email" in data) || typeof data.email !== "string") {
    return null;
  }
  const email = data.email.trim().toLowerCase();
  const isEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  return email.length <= 254 && isEmail ? email : null;
}

async function changeCollaborator(
  request: Request,
  { params }: CollaboratorsContext,
  action: "invite" | "remove",
) {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const email = await readEmail(request);
  if (!email) return Response.json({ error: "Enter a valid email address." }, { status: 400 });

  const { projectId } = await params;
  function forbidden() {
    return Response.json({ error: "Only the project owner can manage access." }, { status: 403 });
  }

  try {
    if (action === "invite") {
      if (!(await inviteProjectCollaborator(projectId, userId, email))) return forbidden();
    } else {
      await removeProjectCollaborator(projectId, userId, email);
    }
    return new Response(null, { status: 204 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") {
      return forbidden();
    }
    throw error;
  }
}

export function POST(request: Request, context: CollaboratorsContext) {
  return changeCollaborator(request, context, "invite");
}

export function DELETE(request: Request, context: CollaboratorsContext) {
  return changeCollaborator(request, context, "remove");
}
