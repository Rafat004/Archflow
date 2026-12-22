import { auth } from "@clerk/nextjs/server";

import { Prisma } from "@/app/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import { readProjectInput } from "@/lib/project-input";

export async function GET() {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const projects = await prisma.project.findMany({
    where: { ownerId: userId },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });

  return Response.json({ projects }, { headers: { "Cache-Control": "private, no-store" } });
}

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const input = await readProjectInput(request, "create");
  if (!input) {
    return Response.json({ error: "Invalid project name or room suffix." }, { status: 400 });
  }

  try {
    const project = await prisma.project.create({ data: { ...input, ownerId: userId } });
    return Response.json({ project }, { status: 201 });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return Response.json({ error: "Room ID already exists." }, { status: 409 });
    }
    throw error;
  }
}
