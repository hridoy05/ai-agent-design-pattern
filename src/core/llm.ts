import "dotenv/config";
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY!,
});

const MODEL =
  process.env.GEMINI_MODEL ?? "gemini-3.1-flash-lite";

// Only responsibility: send prompt and receive text.
export async function generate(
  system: string,
  prompt: string
): Promise<string> {

  const response = await ai.models.generateContent({
    model: MODEL,
    contents: `
SYSTEM INSTRUCTIONS:
${system}

USER INPUT:
${prompt}
`
  });

  const output = response.text;

  if (!output) {
    throw new Error("Gemini returned an empty response");
  }

  return output.trim();
}

// Parse structured JSON returned by the model.
// Parsing and validation belong to our application.
export function parseJSON<T>(text: string): T {

  const cleaned = text
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/, "")
    .trim();

  return JSON.parse(cleaned) as T;
}

// Convenience function. Still uses our own JSON parsing.
export async function generateJSON<T>(
  system: string,
  prompt: string
): Promise<T> {

  const output = await generate(
    system + "\nReturn valid JSON only. No markdown.",
    prompt
  );

  return parseJSON<T>(output);
}
