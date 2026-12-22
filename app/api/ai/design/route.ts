import { auth } from "@clerk/nextjs/server";
import { runs, tasks } from "@trigger.dev/sdk";
import { z } from "zod";

import { getAccessibleProject, readProjectIdentity } from "@/lib/project-access";
import { prisma } from "@/lib/prisma";
import type { designAgent } from "@/trigger/design-agent";
import { chatContentSchema, roomIdSchema } from "@/types/tasks";

const designRequest = z.object({ roomId: roomIdSchema, projectId: roomIdSchema.optional(), prompt: chatContentSchema })
  .refine(({ roomId, projectId }) => !projectId || projectId === roomId);

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const input = designRequest.safeParse(await request.json().catch(() => null));
  if (!input.success) {
    return Response.json({ error: "A valid room ID and a prompt of up to 4,000 characters are required." }, { status: 400 });
  }

  const { roomId, prompt } = input.data;
  const project = await getAccessibleProject(roomId, await readProjectIdentity(userId));
  if (!project) return Response.json({ error: "Forbidden" }, { status: 403 });

  let runId: string | undefined;
  try {
    const run = await tasks.trigger<typeof designAgent>("design-agent", { prompt, roomId: project.id }, {
      concurrencyKey: project.id,
      ttl: "10m",
    });
    runId = run.id;
    await prisma.taskRun.create({ data: { runId, projectId: project.id, userId } });
    return Response.json({ runId, publicToken: run.publicAccessToken }, {
      status: 202, headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    if (runId) await runs.cancel(runId).catch(() => console.error("Could not cancel an untracked design run."));
    const stage = runId ? "record the design run" : "queue the design run";
    const reason = error instanceof Error ? error.name : "Unknown error";
    console.error(`Could not ${stage}. ${reason}`);
    return Response.json({ error: "Could not start design generation." }, { status: 503 });
  }
}
