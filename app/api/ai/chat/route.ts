import { auth, currentUser } from "@clerk/nextjs/server";
import { runs } from "@trigger.dev/sdk";
import { z } from "zod";

import { appendDesignFeedMessage, hasDesignResult, publishDesignResult } from "@/lib/ai-feeds";
import { getAccessibleProject, projectIdentityFromUser } from "@/lib/project-access";
import { prisma } from "@/lib/prisma";
import type { designAgent } from "@/trigger/design-agent";
import { AI_CHAT_FEED, chatContentSchema, chatMessageSchema, designResultText, roomIdSchema, runIdSchema } from "@/types/tasks";

const chatRequest = z.union([
  z.strictObject({ roomId: roomIdSchema, content: chatContentSchema }),
  z.strictObject({ roomId: roomIdSchema, runId: runIdSchema }),
]);

export async function POST(request: Request) {
  const { userId } = await auth();
  if (!userId) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const input = chatRequest.safeParse(await request.json().catch(() => null));
  if (!input.success) return Response.json({ error: "Invalid chat request." }, { status: 400 });

  const { roomId } = input.data;
  const user = await currentUser();
  const project = await getAccessibleProject(roomId, projectIdentityFromUser(userId, user));
  if (!project) return Response.json({ error: "Forbidden" }, { status: 403 });

  try {
    if ("content" in input.data) {
      const sender = (user?.fullName?.trim() || user?.username?.trim() || "Collaborator").slice(0, 200);
      await appendDesignFeedMessage({
        roomId,
        feedId: AI_CHAT_FEED,
        data: chatMessageSchema.parse({ sender, role: "user", content: input.data.content, timestamp: Date.now() }),
      });
    } else {
      const { runId } = input.data;
      const tracked = await prisma.taskRun.findUnique({ where: { runId, projectId: roomId, userId, kind: "DESIGN" }, select: { runId: true } });
      if (!tracked) return Response.json({ error: "Design run not found." }, { status: 404 });
      if (await hasDesignResult(roomId, runId)) return new Response(null, { status: 204 });

      const run = await runs.retrieve<typeof designAgent>(runId);
      if (!run.isCompleted) return Response.json({ error: "The design run is still active." }, { status: 409 });
      await publishDesignResult(roomId, runId, designResultText(run.status === "COMPLETED", run.output?.actionCount));
    }
    return new Response(null, { status: 204 });
  } catch {
    return Response.json({ error: "Could not publish the chat message." }, { status: 502 });
  }
}
