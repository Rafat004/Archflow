import { auth } from "@clerk/nextjs/server";
import { auth as triggerAuth } from "@trigger.dev/sdk";

import { projectAccessFilter, readProjectIdentity } from "@/lib/project-access";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const data: unknown = await request.json().catch(() => null);
  if (!data || typeof data !== "object" || !("runId" in data) || typeof data.runId !== "string" || !/^run_[a-zA-Z0-9]+$/.test(data.runId) || data.runId.length > 128) {
    return Response.json({ error: "A valid run ID is required." }, { status: 400 });
  }

  const identity = await readProjectIdentity(userId);
  const run = await prisma.taskRun.findUnique({
    where: { runId: data.runId, userId, kind: "DESIGN", project: projectAccessFilter(identity) },
    select: { runId: true },
  });
  if (!run) return Response.json({ error: "Design run not found." }, { status: 404 });

  try {
    const token = await triggerAuth.createPublicToken({
      scopes: { read: { runs: [run.runId] } },
      expirationTime: "15m",
    });
    return Response.json({ token }, { headers: { "Cache-Control": "private, no-store" } });
  } catch {
    return Response.json({ error: "Could not authorize the design run." }, { status: 503 });
  }
}
