import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import type { z } from "zod";

/** Small and cheap on purpose: short texts with a clear rubric. */
const MODEL = "claude-haiku-5-5";

/** The interface never uses em dashes, and the model sometimes does. */
export const cleanText = (value: string) => value.replace(/\s*\u2014\s*/g, ", ").trim();

/** Asks the model for a grade in a fixed shape. Throws if the API fails or the reply is unusable. */
export async function askGrader<T extends z.ZodType>(system: string, content: string, schema: T): Promise<z.infer<T>> {
  // Reads ANTHROPIC_API_KEY from the environment. Only ever runs on the server.
  const client = new Anthropic({ timeout: 30_000, maxRetries: 1 });
  const response = await client.messages.parse({
    model: MODEL,
    max_tokens: 4000,
    system,
    messages: [{ role: "user", content }],
    output_config: { effort: "low", format: zodOutputFormat(schema) },
  });
  if (response.stop_reason !== "end_turn" || !response.parsed_output) {
    throw new Error(`Grading returned no usable output: ${response.stop_reason}`);
  }
  return response.parsed_output;
}
