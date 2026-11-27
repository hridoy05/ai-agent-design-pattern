import { generate, generateJSON } from "../core/llm.js";

export async function orchestratorWorkers(
  input: string
) {

  // STEP 1: ORCHESTRATION
  const tasks = await generateJSON<string[]>(
    `
You are an orchestrator.

Break the user goal into 3 independent subtasks.

Return a JSON array of strings.
`,
    input
  );

  // STEP 2: DELEGATION
  // Each worker gets its own task.
  const workerResults = await Promise.all(

    tasks.map(async (task, index) => {

      return generate(
        `You are worker ${index + 1}.
         Complete only your assigned task.`,
        `
        Original goal: ${input}

        Your task: ${task}
        `
      );

    })

  );

  // STEP 3: AGGREGATION
  const final = await generate(
    "You are the aggregator. Combine all worker results.",
    JSON.stringify(workerResults)
  );

  return {
    tasks,
    workerResults,
    final
  };
}
