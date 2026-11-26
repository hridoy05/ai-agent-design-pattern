import { generate, generateJSON } from "../core/llm.js";

export async function planAndExecute(
  goal: string
) {

  // STEP 1: PLANNING
  let plan = await generateJSON<string[]>(
    `
You are a planning agent.

Break the goal into small executable steps.
Return a JSON array.
`,
    goal
  );

  const results: string[] = [];

  // STEP 2: EXECUTION
  for (let i = 0; i < plan.length; i++) {

    const result = await generate(
      `
You are an execution agent.
Execute the assigned step.
`,
      `
Goal: ${goal}

Full plan:
${JSON.stringify(plan)}

Current step:
${plan[i]}

Previous results:
${JSON.stringify(results)}
`
    );

    results.push(result);

    // STEP 3: REPLANNING
    if (i < plan.length - 1) {

      const remaining = await generateJSON<string[]>(
        `
You are a replanner.

Based on the execution results:
1. Decide whether the remaining plan needs updating.
2. Return only the remaining steps.
3. Do not repeat completed steps.

Return a JSON array.
`,
        `
Goal: ${goal}

Original plan:
${JSON.stringify(plan)}

Completed results:
${JSON.stringify(results)}

Remaining plan:
${JSON.stringify(plan.slice(i + 1))}
`
      );

      plan = [
        ...plan.slice(0, i + 1),
        ...remaining
      ];
    }
  }

  // STEP 4: FINAL SYNTHESIS
  const final = await generate(
    "Combine the execution results into a final answer.",
    JSON.stringify(results)
  );

  return { plan, results, final };
}
