import { auth } from "@clerk/nextjs/server";
import { runs, tasks } from "@trigger.dev/sdk";

import { getAccessibleProject, readProjectIdentity } from "@/lib/project-access";
import { prisma } from "@/lib/prisma";
import type { generateSpec } from "@/trigger/generate-spec";
import { specPayloadSchema, specRequestSchema } from "@/types/specs";

const maxRequestBytes = 512 * 1024;

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const tooLarge = () => Response.json({ error: "Spec context is too large." }, { status: 413 });
  if (Number(request.headers.get("Content-Length")) > maxRequestBytes) return tooLarge();
  const body = await request.text().catch(() => "");
  if (Buffer.byteLength(body) > maxRequestBytes) return tooLarge();
  let input: unknown;
  try { input = JSON.parse(body); } catch {
    return Response.json({ error: "Invalid spec request." }, { status: 400 });
  }
  const requestData = specRequestSchema.safeParse(input);
  if (!requestData.success) return Response.json({ error: "Invalid spec request." }, { status: 400 });

  const project = await getAccessibleProject(requestData.data.roomId, await readProjectIdentity(userId));
  if (!project) return Response.json({ error: "Forbidden" }, { status: 403 });
  const payload = specPayloadSchema.safeParse({ ...requestData.data, projectId: project.id });
  if (!payload.success) return Response.json({ error: "Invalid canvas graph." }, { status: 400 });

  let runId: string | undefined;
  try {
    const run = await tasks.trigger<typeof generateSpec>("generate-spec", payload.data, { ttl: "10m" });
    runId = run.id;
    await prisma.taskRun.create({ data: { runId, projectId: project.id, userId, kind: "SPEC" } });
    return Response.json({ runId }, { status: 202, headers: { "Cache-Control": "private, no-store" } });
  } catch (error) {
    if (runId) await runs.cancel(runId).catch(() => console.error("Could not cancel an untracked spec run."));
    console.error("Could not queue or record spec generation", error instanceof Error ? error.name : "Unknown");
    return Response.json({ error: "Could not start spec generation." }, { status: 503 });
  }
}
