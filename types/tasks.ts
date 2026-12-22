import { z } from "zod";

export const AI_CHAT_FEED = "ai-chat";
export const AI_STATUS_FEED = "ai-status-feed";

export const chatContentSchema = z.string().trim().min(1).max(4000);
export const roomIdSchema = z.string().min(1).max(128);
export const runIdSchema = z.string().max(128).regex(/^run_[a-zA-Z0-9]+$/);

export const chatMessageSchema = z.object({
  sender: z.string().trim().min(1).max(200),
  role: z.enum(["user", "assistant"]),
  content: chatContentSchema,
  timestamp: z.number().int().nonnegative().max(8.64e15),
});

export const designActivitySchema = z.object({
  runId: runIdSchema,
  stage: z.enum(["started", "processing", "complete", "failed"]),
  message: z.string().trim().min(1).max(400),
});

export const designRunSchema = z.object({
  runId: runIdSchema,
  publicToken: z.string().min(1),
});

export type DesignRun = z.infer<typeof designRunSchema>;

export function designResultMessageId(runId: string) {
  return `design-result-${runId}`;
}

export function designResultText(succeeded: boolean, actionCount?: number) {
  if (!succeeded) return "Archflow AI could not finish this design. Try again.";
  return actionCount === 0 ? "Archflow AI finished. No canvas changes were needed." : "Archflow AI applied the design to the canvas.";
}
