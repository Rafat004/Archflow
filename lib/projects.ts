import { auth, currentUser } from "@clerk/nextjs/server";

import { prisma } from "@/lib/prisma";

export interface ProjectSummary {
  id: string;
  name: string;
}

export interface ProjectLists {
  ownedProjects: ProjectSummary[];
  sharedProjects: ProjectSummary[];
}

export async function getEditorProjects(): Promise<ProjectLists> {
  const { userId } = await auth.protect();
  const user = await currentUser();
  const emails = user?.emailAddresses
    .filter((address) => address.verification?.status === "verified")
    .map((address) => address.emailAddress) ?? [];

  const projects = await prisma.project.findMany({
    where: {
      OR: [
        { ownerId: userId },
        { collaborators: { some: { email: { in: emails, mode: "insensitive" } } } },
      ],
    },
    select: { id: true, name: true, ownerId: true },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });

  const lists: ProjectLists = { ownedProjects: [], sharedProjects: [] };
  for (const { id, name, ownerId } of projects) {
    const list = ownerId === userId ? lists.ownedProjects : lists.sharedProjects;
    list.push({ id, name });
  }
  return lists;
}
