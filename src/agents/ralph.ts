
import { readFile, writeFile } from "node:fs/promises";
import { reactAgent } from "./react-agent.js";

type Task = {
  id: string;
  description: string;
  status: "pending" | "completed";
  attempts: number;
  lastFeedback?: string;
};

type RalphState = {
  goal: string;
  tasks: Task[];
};

const STATE_FILE = "./ralph-state.json";

async function loadState(): Promise<RalphState> {
  const raw = await readFile(STATE_FILE, "utf-8");
  return JSON.parse(raw) as RalphState;
}

async function saveState(state: RalphState) {
  await writeFile(
    STATE_FILE,
    JSON.stringify(state, null, 2),
    "utf-8"
  );
}

// Replace this with real verification,
// such as running tests, typecheck, or build.
async function verifyTask(
  task: Task,
  result: string
): Promise<{ passed: boolean; feedback: string }> {
  // This is only a demonstration.
  // A real coding agent should inspect actual test output.
  return {
    passed: result.length > 0,
    feedback: "No external verification configured.",
  };
}

export async function runRalphLoop(maxIterations = 10) {
  const state = await loadState();

  for (let i = 1; i <= maxIterations; i++) {
    // Find the next incomplete task
    const task = state.tasks.find(
      (item) => item.status === "pending"
    );

    // Stop when every task is completed
    if (!task) {
      console.log("All tasks completed.");
      return state;
    }

    console.log(
      `Iteration ${i}: Working on ${task.id}`
    );

    task.attempts += 1;

    // A new agent invocation.
    // No previous conversation history is passed.
    const result = await reactAgent(`
Overall goal:
${state.goal}

Current task:
${task.description}

Previous attempt feedback:
${task.lastFeedback ?? "No previous attempt."}

Work only on this task.
Return the result when finished.
    `);

    // Verify the result
    const verification = await verifyTask(
      task,
      result.answer
    );

    if (verification.passed) {
      task.status = "completed";
      task.lastFeedback = undefined;
    } else {
      task.lastFeedback = verification.feedback;
    }

    // Persist progress for the next iteration
    await saveState(state);
  }

  console.log("Maximum iterations reached.");
  return state;
}
