import { reactAgent } from "./agents/react-agent.ts";

import { planAndExecute } from "./agents/plan-execute.ts";
import { selfRefine } from "./agents/self-refine.ts";
import { reflexion } from "./agents/reflexion.ts";

import { promptChaining } from "./workflows/prompt-chaining.ts";
import { routing } from "./workflows/routing.ts";
import { parallelization } from "./workflows/parallelization.ts";
import { orchestratorWorkers } from "./workflows/orchestrator-workers.ts";
import { evaluatorOptimizer } from "./workflows/evaluator-optimizer.ts";

import { supervisor } from "./multi-agents/supervisor.ts";
import { dispatcher } from "./multi-agents/dispatcher.ts";
import { evaluatorOptimizerAgents } from "./multi-agents/evaluator-optimizer.ts";
import { peerToPeer } from "./multi-agents/peer-to-peer.ts";

const input =
  "I want to become a backend-focused AI engineer. " +
  "Create a practical learning roadmap and recommend relevant courses.";

const demos: Record<string, (input: string) => Promise<unknown>> = {

  "1": promptChaining,
  "2": routing,
  "3": parallelization,
  "4": orchestratorWorkers,
  "5": evaluatorOptimizer,

  "6": reactAgent,
  "7": planAndExecute,
  "8": selfRefine,
  "9": reflexion,

  "10": supervisor,
  "11": dispatcher,
  "12": evaluatorOptimizerAgents,
  "13": peerToPeer

};

async function main() {

  const choice = process.argv[2] ?? "6";

  const selected = demos[choice];

  if (!selected) {
    throw new Error("Invalid demo number");
  }

  const result = await selected(input);

  console.dir(result, {
    depth: null,
    colors: true
  });
}

main().catch(console.error);
