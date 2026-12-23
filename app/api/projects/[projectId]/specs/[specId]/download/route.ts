import { serveProjectSpec } from "@/lib/project-specs";

export async function GET(_request: Request, { params }: RouteContext<"/api/projects/[projectId]/specs/[specId]/download">) {
  const { projectId, specId } = await params;
  return serveProjectSpec(projectId, specId, true);
}
