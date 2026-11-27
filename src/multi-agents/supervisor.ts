import { generate, generateJSON } from "../core/llm.js";

// Specialist 1
async function careerAgent(task: string) {
  return generate(
    "You are a career specialist.",
    task
  );
}

// Specialist 2
async function educationAgent(task: string) {
  return generate(
    "You are an education specialist.",
    task
  );
}

// Specialist 3
async function fundingAgent(task: string) {
  return generate(
    "You are a funding specialist.",
    task
  );
}

type Delegation = {
  career: string;
  education: string;
  funding: string;
};

export async function supervisor(
  input: string
) {

  // STEP 1: SUPERVISOR RECEIVES GOAL
  // STEP 2: BREAK DOWN TASK
  const tasks = await generateJSON<Delegation>(
    `
You are the supervisor.

Break the user request into three specialist tasks.

Return JSON:
{
  "career": "...",
  "education": "...",
  "funding": "..."
}

If a specialist is irrelevant, return "skip".
`,
    input
  );

  // STEP 3: DELEGATION
  const [career, education, funding] = await Promise.all([

    tasks.career === "skip"
      ? Promise.resolve("Skipped")
      : careerAgent(tasks.career),

    tasks.education === "skip"
      ? Promise.resolve("Skipped")
      : educationAgent(tasks.education),

    tasks.funding === "skip"
      ? Promise.resolve("Skipped")
      : fundingAgent(tasks.funding)

  ]);

  // STEP 4: RECEIVE RESULTS
  const results = {
    career,
    education,
    funding
  };

  // STEP 5: SUPERVISOR SYNTHESIS
  const final = await generate(
    `
You are the supervisor.

Combine specialist outputs.
Remove duplication.
Resolve contradictions.
Produce one final answer.
`,
    JSON.stringify(results)
  );

  return {
    tasks,
    results,
    final
  };
}
