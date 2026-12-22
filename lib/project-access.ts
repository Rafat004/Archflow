import { auth, currentUser } from "@clerk/nextjs/server";

import type { Prisma } from "@/app/generated/prisma/client";
import { prisma } from "@/lib/prisma";

export interface ProjectIdentity {
  userId: string;
  primaryEmail: string | null;
  verifiedEmails: string[];
}

export async function getProjectIdentity(): Promise<ProjectIdentity> {
  const { userId } = await auth.protect();
  return readProjectIdentity(userId);
}

export async function readProjectIdentity(userId: string): Promise<ProjectIdentity> {
  return projectIdentityFromUser(userId, await currentUser());
}

export function projectIdentityFromUser(
  userId: string,
  user: Awaited<ReturnType<typeof currentUser>>,
): ProjectIdentity {
  const verifiedAddresses = user?.emailAddresses.filter(
    (address) => address.verification?.status === "verified",
  ) ?? [];

  return {
    userId,
    primaryEmail: verifiedAddresses.find((address) => address.id === user?.primaryEmailAddressId)
      ?.emailAddress ?? null,
    verifiedEmails: verifiedAddresses.map((address) => address.emailAddress),
  };
}

export function projectAccessFilter({ userId, verifiedEmails }: ProjectIdentity) {
  return {
    OR: [
      { ownerId: userId },
      { collaborators: { some: { email: { in: verifiedEmails, mode: "insensitive" } } } },
    ],
  } satisfies Prisma.ProjectWhereInput;
}

export function getAccessibleProject(roomId: string, identity: ProjectIdentity) {
  return prisma.project.findUnique({
    where: { id: roomId, ...projectAccessFilter(identity) },
    select: { id: true, name: true, canvasJsonPath: true },
  });
}
