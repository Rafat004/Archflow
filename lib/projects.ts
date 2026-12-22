import { prisma } from "@/lib/prisma";
import { projectAccessFilter, type ProjectIdentity } from "@/lib/project-access";

export interface ProjectSummary {
  id: string;
  name: string;
}

export interface ProjectLists {
  ownedProjects: ProjectSummary[];
  sharedProjects: ProjectSummary[];
}

export async function getEditorProjects(identity: ProjectIdentity): Promise<ProjectLists> {
  const projects = await prisma.project.findMany({
    where: projectAccessFilter(identity),
    select: { id: true, name: true, ownerId: true },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
  });

  const lists: ProjectLists = { ownedProjects: [], sharedProjects: [] };
  for (const { id, name, ownerId } of projects) {
    const list = ownerId === identity.userId ? lists.ownedProjects : lists.sharedProjects;
    list.push({ id, name });
  }
  return lists;
}
