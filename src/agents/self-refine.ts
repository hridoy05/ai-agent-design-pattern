import { generate } from "../core/llm.js";

export async function selfRefine(
  input: string
) {

  let output = await generate(
    "Generate an initial solution.",
    input
  );

  const maxRefinements = 3;

  const critiques: string[] = [];

  for (
    let i = 0;
    i < maxRefinements;
    i++
  ) {

    // Critique
    const critique = await generate(
      `
You are a critic.

Identify:
- Mistakes
- Missing information
- Weak explanations
- Possible improvements
`,
      `
Original request:
${input}

Current output:
${output}
`
    );

    critiques.push(critique);

    // Refine
    output = await generate(
      `
Improve the output using the critique.
Preserve correct information.
`,
      `
Previous output:
${output}

Critique:
${critique}
`
    );

  }

  return {
    final: output,
    critiques
  };
}
