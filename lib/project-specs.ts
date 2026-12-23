import { auth } from "@clerk/nextjs/server";
import { BlobNotFoundError, get } from "@vercel/blob";

import { getAccessibleProject, readProjectIdentity } from "@/lib/project-access";
import { prisma } from "@/lib/prisma";
import { specMarkdownType } from "@/lib/spec-storage";

export function specFilename(id: string) {
  return `architecture-${id}.md`;
}

export async function authorizeSpecProject(projectId: string) {
  const { userId } = await auth();
  if (!userId) return { error: Response.json({ error: "Unauthorized" }, { status: 401 }) };
  const project = await getAccessibleProject(projectId, await readProjectIdentity(userId));
  if (!project) return { error: Response.json({ error: "Forbidden" }, { status: 403 }) };
  return { project };
}

export async function serveProjectSpec(projectId: string, specId: string, download: boolean) {
  const access = await authorizeSpecProject(projectId);
  if (access.error) return access.error;

  const spec = await prisma.projectSpec.findUnique({ where: { id: specId, projectId }, select: { id: true, filePath: true } });
  const notFound = () => Response.json({ error: "Spec not found." }, { status: 404 });
  if (!spec) return notFound();

  try {
    const blob = await get(spec.filePath, { access: "private", useCache: false });
    if (blob?.statusCode !== 200) return notFound();
    return new Response(blob.stream, {
      headers: {
        "Cache-Control": "private, no-store",
        "Content-Type": specMarkdownType,
        "X-Content-Type-Options": "nosniff",
        ...(download && { "Content-Disposition": `attachment; filename="${specFilename(spec.id)}"` }),
      },
    });
  } catch (error) {
    if (error instanceof BlobNotFoundError) return notFound();
    return Response.json({ error: "Could not load the spec." }, { status: 502 });
  }
}
