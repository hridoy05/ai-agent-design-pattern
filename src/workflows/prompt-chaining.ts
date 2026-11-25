import { generate } from "../core/llm.js";

export async function promptChaining(input: string) {

  // Step 1
  const requirements = await generate(
    "You are a requirement analyst.",
    input
  );

  // Step 2
  const plan = await generate(
    "Create an implementation plan.",
    requirements
  );

  // Step 3
  const result = await generate(
    "Produce the final answer using this plan.",
    plan
  );

  return result;
}
