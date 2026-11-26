// OTA-তে agent প্রথমে বর্তমান situation বা environment পর্যবেক্ষণ করে, তারপর কী করা উচিত সিদ্ধান্ত নেয়, তারপর action নেয়।
import { generateJSON } from "../core/llm.js";
import { tools, executeTool } from "../core/tools.js";

type Observation = {
  source: string;
  data: unknown;
};

type OTADecision =
  | {
      type: "act";
      tool: string;
      args: Record<string, unknown>;
    }
  | {
      type: "final";
      answer: string;
    };

export async function otaAgent(goal: string) {
  const observations: Observation[] = [
    {
      source: "user",
      data: goal,
    },
  ];

  const availableTools = Object.entries(tools).map(
    ([name, tool]) => ({
      name,
      description: tool.description,
    })
  );

  const maxIterations = 6;

  for (let iteration = 1; iteration <= maxIterations; iteration++) {
    // 1. OBSERVE
    const currentObservation = observations
      .map((item) => ({
        source: item.source,
        data: item.data,
      }));

    // 2. THINK
    const decision = await generateJSON<OTADecision>(
      `
You are an OTA agent.

Your cycle is:
1. Observe the current situation.
2. Think about the next action.
3. Act using one available tool, or return a final answer.

Available tools:
${JSON.stringify(availableTools)}

Return JSON only.
      `,
      JSON.stringify({
        goal,
        iteration,
        observations: currentObservation,
      })
    );

    // 3. ACT
    if (decision.type === "final") {
      return {
        answer: decision.answer,
        observations,
        iterations: iteration,
      };
    }

    const result = await executeTool(
      decision.tool,
      decision.args
    );

    observations.push({
      source: decision.tool,
      data: result,
    });
  }

  return {
    answer: "Stopped: maximum iterations reached.",
    observations,
    iterations: maxIterations,
  };
}
