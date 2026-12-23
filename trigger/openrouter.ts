import { createOpenRouter } from "@openrouter/ai-sdk-provider";

export function nemotronFreeModel() {
  const apiKey = process.env.OPENROUTER_API_KEY?.trim();
  if (!apiKey) throw new Error("Set OPENROUTER_API_KEY in the Trigger.dev worker environment.");

  return createOpenRouter({ apiKey, compatibility: "strict" }).chat("nvidia/nemotron-3.5-super-vl:free", {
    provider: { require_parameters: true, max_price: { prompt: 0, completion: 0, request: 0 } },
    extraBody: { reasoning: { enabled: false } },
  });
}
