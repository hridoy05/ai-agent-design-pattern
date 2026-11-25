import { generate, generateJSON } from "../core/llm.js";

type Review = {
  accepted: boolean;
  feedback: string;
};

async function generatorAgent(
  task: string,
  feedback = ""
) {
  return generate(
    `
You are a solution generator.

Improve your solution using evaluator feedback.
`,
    `
Task:
${task}

Previous feedback:
${feedback}
`
  );
}

async function evaluatorAgent(
  task: string,
  output: string
) {
  return generateJSON<Review>(
    `
You are an independent evaluator.

Check the output against the task.
Return:
{
  "accepted": boolean,
  "feedback": "..."
}
`,
    `
Task:
${task}

Output:
${output}
`
  );
}

export async function evaluatorOptimizerAgents(
  task: string
) {

  let output = "";
  let feedback = "";

  const history: Review[] = [];

  for (let i = 0; i < 3; i++) {

    // Generator Agent
    output = await generatorAgent(
      task,
      feedback
    );

    // Evaluator Agent
    const review = await evaluatorAgent(
      task,
      output
    );

    history.push(review);

    if (review.accepted) {
      break;
    }

    feedback = review.feedback;
  }

  return {
    output,
    history
  };
}
