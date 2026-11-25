import { generate } from "../core/llm.js";

export async function routing(input: string) {

  // Step 1: Classification
  const category = await generate(
    `
Classify the user request.

Return only one:
career
education
funding
`,
    input
  );

  // Step 2: Routing
  switch (category.toLowerCase().trim()) {

    case "career":
      return generate(
        "You are a career specialist.",
        input
      );

    case "education":
      return generate(
        "You are an education specialist.",
        input
      );

    case "funding":
      return generate(
        "You are a funding specialist.",
        input
      );

    default:
      return generate(
        "You are a general assistant.",
        input
      );
  }
}
