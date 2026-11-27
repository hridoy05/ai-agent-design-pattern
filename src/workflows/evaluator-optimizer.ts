import { generate, generateJSON } from "../core/llm.js";

type Evaluation = {
  accepted: boolean;
  feedback: string;
  score: number;
};

export async function evaluatorOptimizer(
  input: string
) {

  const maxIterations = 3;

  // Initial generation
  let draft = await generate(
    "Generate a solution for the user.",
    input
  );

  const history: Evaluation[] = [];

  for (
    let iteration = 1;
    iteration <= maxIterations;
    iteration++
  ) {

    // STEP 1: EVALUATION
    const evaluation = await generateJSON<Evaluation>(
      `
You are an evaluator.

Evaluate the solution based on:
- Correctness
- Completeness
- Clarity
- User requirements

Return:
{
  "accepted": true or false,
  "feedback": "Your feedback",
  "score": 0 to 100
}
`,
      `
Original request:
${input}

Current solution:
${draft}
`
    );

    history.push(evaluation);

    console.log("Evaluation:", evaluation);

    // STEP 2: STOP CONDITION
    if (evaluation.accepted || evaluation.score >= 90) {
      break;
    }

    // STEP 3: OPTIMIZATION
    draft = await generate(
      `
Improve the solution using evaluator feedback.
Do not ignore the original requirements.
`,
      `
Original request:
${input}

Previous solution:
${draft}

Evaluator feedback:
${evaluation.feedback}
`
    );
  }

  return {
    final: draft,
    history
  };
}
