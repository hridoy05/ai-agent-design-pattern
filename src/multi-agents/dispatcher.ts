import { generate } from "../core/llm.js";

async function careerAgent(input: string) {
  return generate(
    "You are a career specialist.",
    input
  );
}

async function educationAgent(input: string) {
  return generate(
    "You are an education specialist.",
    input
  );
}

async function fundingAgent(input: string) {
  return generate(
    "You are a funding specialist.",
    input
  );
}

export async function dispatcher(
  input: string
) {

  // STEP 1: CLASSIFY
  const category = await generate(
    `
Classify this request.

Return exactly one:
career
education
funding
`,
    input
  );

  // STEP 2: DISPATCH
  if (category.toLowerCase().includes("education")) {
    return educationAgent(input);
  }

  if (category.toLowerCase().includes("funding")) {
    return fundingAgent(input);
  }

  return careerAgent(input);
}
