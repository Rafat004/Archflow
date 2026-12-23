import { authorizeSpecProject, specFilename } from "@/lib/project-specs";
import { prisma } from "@/lib/prisma";

export async function GET(_request: Request, { params }: RouteContext<"/api/projects/[projectId]/specs">) {
  const { projectId } = await params;
  const access = await authorizeSpecProject(projectId);
  if (access.error) return access.error;
  const specs = await prisma.projectSpec.findMany({
    where: { projectId }, orderBy: [{ createdAt: "desc" }, { id: "desc" }], select: { id: true, createdAt: true },
  });
  return Response.json(specs.map(({ id, createdAt }) => ({ id, createdAt, filename: specFilename(id) })), {
    headers: { "Cache-Control": "private, no-store" },
  });
}
