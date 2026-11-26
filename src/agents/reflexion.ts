// Reflexion records lessons from an execution attempt and uses those lessons in future attempts.
import { generate, generateJSON } from "../core/llm.js";

type Reflection = {
  success: boolean;
  lesson: string;
  feedback: string;
};

// Simple in-memory episodic memory.
const episodicMemory: string[] = [];

export async function reflexion(
  goal: string
) {

  // STEP 1: RETRIEVE MEMORY
  const previousLessons = episodicMemory.slice(-5);

  // STEP 2: ACTOR
  const attempt = await generate(
    `
You are an actor agent.

Complete the task using previous lessons
when relevant.
`,
    `
Goal:
${goal}

Previous lessons:
${JSON.stringify(previousLessons)}
`
  );

  // STEP 3: EVALUATOR
  const evaluation = await generateJSON<Reflection>(
    `
You are an evaluator.

Evaluate whether the attempt succeeded.

Return JSON:
{
  "success": boolean,
  "lesson": "What should be learned",
  "feedback": "What went wrong or right"
}
`,
    `
Goal:
${goal}

Attempt:
${attempt}
`
  );

  // STEP 4: REFLECTION
  const lesson = await generate(
    `
Write one concise reusable lesson
for a future attempt.
`,
    JSON.stringify(evaluation)
  );

  // STEP 5: SAVE MEMORY
  episodicMemory.push(lesson);

  return {
    attempt,
    evaluation,
    memory: episodicMemory
  };
}
