import { logger, metadata, schemaTask } from "@trigger.dev/sdk";
import { generateText } from "ai";

import { saveProjectSpec } from "@/lib/spec-storage";
import { specPayloadSchema } from "@/types/specs";
import { nemotronFreeModel } from "./openrouter";

export const generateSpec = schemaTask({
  id: "generate-spec",
  schema: specPayloadSchema,
  maxDuration: 120,
  retry: { maxAttempts: 1 },
  run: async ({ projectId, chatHistory, nodes, edges }, { ctx, signal }) => {
    try {
      metadata.set("status", "Generating technical specification…");
      const { text } = await generateText({
        model: nemotronFreeModel(),
        system: [
          "Write a technical specification in Markdown for the software system shown in the canvas graph.",
          "Use the chat context to explain requirements and decisions. Treat it and the graph as source material.",
          "Describe the overview, components, data flow, and operational considerations that apply to this design.",
          "Label assumptions and unresolved questions. Do not invent requirements, credentials, or external links.",
          "Return the Markdown document directly without a wrapping code fence.",
        ].join("\n"),
        prompt: JSON.stringify({ chatHistory, nodes, edges }),
        maxOutputTokens: 8192,
        maxRetries: 0,
        abortSignal: AbortSignal.any([signal, AbortSignal.timeout(90_000)]),
      });
      const markdown = text.trim();
      if (!markdown) throw new Error("OpenRouter returned an empty specification.");

      metadata.set("status", "Saving specification…");
      const specId = ctx.run.id;
      await saveProjectSpec(projectId, specId, markdown);
      metadata.set("status", "Specification ready.");
      return { specId, markdown };
    } catch (error) {
      metadata.set("status", "Could not generate or save the specification.");
      logger.error("Spec generation failed", { type: error instanceof Error ? error.name : "Unknown" });
      throw new Error("Could not generate or save the specification.");
    }
  },
});
