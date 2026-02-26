import { Mistral } from "@mistralai/mistralai";

const apiKey = process.env.MISTRAL_API_KEY;

if (!apiKey) {
  console.error("MISTRAL_API_KEY is not defined in environment variables.");
}

export const mistralClient = apiKey ? new Mistral({ apiKey }) : null;

export function requireMistralClient(): Mistral {
  if (!mistralClient) {
    throw new Error("Mistral client not initialized");
  }

  return mistralClient;
}
