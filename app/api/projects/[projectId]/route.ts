import { auth } from "@clerk/nextjs/server";

import { Prisma } from "@/app/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { readProjectInput } from "@/lib/project-input";

async function handleMissingOwnedProject(error: unknown, projectId: string) {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError) || error.code !== "P2025") {
    throw error;
  }

  const project = await prisma.project.findUnique({
    where: { id: projectId },
    select: { id: true },
  });
  return project
    ? Response.json({ error: "Forbidden" }, { status: 403 })
    : Response.json({ error: "Project not found" }, { status: 404 });
}

export async function PATCH(request: Request, { params }: RouteContext<"/api/projects/[projectId]">) {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const input = await readProjectInput(request, "rename");
  if (!input) {
    return Response.json({ error: "Expected a JSON object with a nonempty name." }, { status: 400 });
  }

  const { projectId } = await params;
  try {
    const project = await prisma.project.update({
      where: { id: projectId, ownerId: userId },
      data: { name: input.name },
    });
    return Response.json({ project });
  } catch (error) {
    return handleMissingOwnedProject(error, projectId);
  }
}

export async function DELETE(_request: Request, { params }: RouteContext<"/api/projects/[projectId]">) {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const { projectId } = await params;
  try {
    await prisma.project.delete({ where: { id: projectId, ownerId: userId } });
    return new Response(null, { status: 204 });
  } catch (error) {
    return handleMissingOwnedProject(error, projectId);
  }
}
