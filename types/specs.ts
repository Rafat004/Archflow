import { z } from "zod";

import { readCanvasSnapshot } from "@/lib/canvas-snapshot";
import { chatContentSchema, roomIdSchema } from "@/types/tasks";

export const specRequestSchema = z.object({
  roomId: roomIdSchema,
  chatHistory: z.array(z.object({ role: z.enum(["user", "assistant"]), content: chatContentSchema })).max(50),
  nodes: z.array(z.unknown()).max(300),
  edges: z.array(z.unknown()).max(600),
});

export const specPayloadSchema = specRequestSchema.extend({ projectId: roomIdSchema })
  .transform(({ projectId, roomId, chatHistory, nodes, edges }, ctx) => {
    const snapshot = readCanvasSnapshot({ nodes, edges });
    if (!snapshot || projectId !== roomId) {
      ctx.addIssue({ code: "custom", message: "Invalid room or canvas graph." });
      return z.NEVER;
    }
    return { projectId, roomId, chatHistory, ...snapshot };
  });

export const specListSchema = z.array(z.object({
  id: z.string().min(1),
  filename: z.string().min(1),
  createdAt: z.iso.datetime(),
}));

export type SpecSummary = z.infer<typeof specListSchema>[number];
