import { generate, generateJSON } from "../core/llm.js";
import { executeTool, tools } from "../core/tools.js";

type AgentDecision =
  | {
      type: "tool";
      tool: string;
      args: Record<string, unknown>;
      reason: string;
    }
  | {
      type: "final";
      answer: string;
    };

type Observation = {
  tool: string;
  result: unknown;
};

export async function reactAgent(
  userGoal: string
) {

  const maxIterations = 6;

  const observations: Observation[] = [];

  for (
    let iteration = 1;
    iteration <= maxIterations;
    iteration++
  ) {

    console.log(`\nIteration: ${iteration}`);

    // STEP 1: THINK
    const decision = await generateJSON<AgentDecision>(
      `
You are an AI Agent operating in a ReAct loop.

Available tools:
${Object.values(tools)
  .map(t => `${t.name}: ${t.description}`)
  .join("\n")}

Choose one action.

Return either:

{
  "type": "tool",
  "tool": "searchCourses",
  "args": { "topic": "agents" },
  "reason": "Why this tool is needed"
}

OR:

{
  "type": "final",
  "answer": "Final response"
}

Only select tools from the available list.
Do not invent tool results.
`,
      `
USER GOAL:
${userGoal}

PREVIOUS OBSERVATIONS:
${JSON.stringify(observations, null, 2)}

CURRENT ITERATION:
${iteration}/${maxIterations}
`
    );

    console.log("Decision:", decision);

    // STEP 2: CHECK STOP CONDITION
    if (decision.type === "final") {

      return {
        answer: decision.answer,
        observations
      };
    }

    // STEP 3: ACT
    const toolResult = await executeTool(
      decision.tool,
      decision.args
    );

    console.log("Tool result:", toolResult);

    // STEP 4: OBSERVE
    observations.push({
      tool: decision.tool,
      result: toolResult
    });

    // STEP 5: LOOP BACK TO THINK
  }

  return {
    answer: "Maximum iterations reached.",
    observations
  };
}
