import { clerkClient } from "@clerk/nextjs/server";

import { prisma } from "@/lib/prisma";
import { projectAccessFilter, type ProjectIdentity } from "@/lib/project-access";
import type { ProjectCollaboratorView, ProjectSharing } from "@/lib/project-sharing";

export async function listProjectCollaborators(
  projectId: string,
  identity: ProjectIdentity,
): Promise<ProjectSharing | null> {
  const project = await prisma.project.findUnique({
    where: { id: projectId, ...projectAccessFilter(identity) },
    select: {
      ownerId: true,
      collaborators: {
        select: { email: true },
        orderBy: [{ createdAt: "asc" }, { email: "asc" }],
      },
    },
  });
  if (!project) return null;

  const emails = [...new Set(project.collaborators.map(({ email }) => email.toLowerCase()))];
  const profiles = await getCollaboratorProfiles(emails);
  return {
    canManage: project.ownerId === identity.userId,
    collaborators: emails.map((email) => profiles.get(email) ?? { email, name: null, imageUrl: null }),
  };
}

async function getCollaboratorProfiles(emails: string[]) {
  const profiles = new Map<string, ProjectCollaboratorView>();
  if (!emails.length) return profiles;

  try {
    const clerk = await clerkClient();
    const requestedEmails = new Set(emails);
    const batchSize = 100;
    for (let start = 0; start < emails.length; start += batchSize) {
      const { data: users } = await clerk.users.getUserList({
        emailAddress: emails.slice(start, start + batchSize),
        limit: batchSize,
      });
      for (const user of users) {
        const name = user.fullName || user.username || null;
        for (const address of user.emailAddresses) {
          const email = address.emailAddress.toLowerCase();
          if (address.verification?.status === "verified" && requestedEmails.has(email)) {
            profiles.set(email, { email, name, imageUrl: user.imageUrl || null });
          }
        }
      }
    }
  } catch {
    console.warn("Clerk collaborator profiles are temporarily unavailable.");
  }
  return profiles;
}

export async function inviteProjectCollaborator(projectId: string, userId: string, email: string) {
  const where = { id: projectId, ownerId: userId };
  const project = await prisma.project.findUnique({
    where,
    select: {
      collaborators: {
        where: { email: { equals: email, mode: "insensitive" } },
        select: { email: true },
        take: 1,
      },
    },
  });
  if (!project) return false;
  if (project.collaborators.length) return true;

  await prisma.project.update({
    where,
    data: { collaborators: { createMany: { data: [{ email }], skipDuplicates: true } } },
    select: { id: true },
  });
  return true;
}

export async function removeProjectCollaborator(projectId: string, userId: string, email: string) {
  await prisma.project.update({
    where: { id: projectId, ownerId: userId },
    data: { collaborators: { deleteMany: { email: { equals: email, mode: "insensitive" } } } },
    select: { id: true },
  });
}
