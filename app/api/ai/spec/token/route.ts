import { auth } from "@clerk/nextjs/server";
import { auth as triggerAuth } from "@trigger.dev/sdk";
import { z } from "zod";

import { projectAccessFilter, readProjectIdentity } from "@/lib/project-access";
import { prisma } from "@/lib/prisma";
import { runIdSchema } from "@/types/tasks";

const tokenRequest = z.object({ runId: runIdSchema });

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const input = tokenRequest.safeParse(await request.json().catch(() => null));
  if (!input.success) return Response.json({ error: "A valid run ID is required." }, { status: 400 });

  const identity = await readProjectIdentity(userId);
  const run = await prisma.taskRun.findUnique({
    where: { runId: input.data.runId, userId, kind: "SPEC", project: projectAccessFilter(identity) },
    select: { runId: true },
  });
  if (!run) return Response.json({ error: "Spec run not found." }, { status: 404 });

  try {
    const token = await triggerAuth.createPublicToken({ scopes: { read: { runs: [run.runId] } }, expirationTime: "1h" });
    return Response.json({ token }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return Response.json({ error: "Could not authorize the spec run." }, { status: 503 });
  }
}
