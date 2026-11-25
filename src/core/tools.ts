export type Tool = {
  name: string;
  description: string;

  execute: (
    args: Record<string, unknown>
  ) => Promise<unknown>;
};

// Tool 1
async function searchCourses(
  args: Record<string, unknown>
) {
  const topic = String(args.topic ?? "");

  const courses = [
    "TypeScript for Backend Engineers",
    "Practical AI Agents",
    "Building LLM Applications",
    "RAG Systems",
    "AI Infrastructure Engineering"
  ];

  return courses.filter(course =>
    course.toLowerCase().includes(topic.toLowerCase())
  );
}

// Tool 2
async function calculateBudget(
  args: Record<string, unknown>
) {
  const monthlyIncome = Number(args.monthlyIncome);
  const months = Number(args.months);

  if (
    !Number.isFinite(monthlyIncome) ||
    !Number.isInteger(months) ||
    monthlyIncome < 0 ||
    months < 1
  ) {
    throw new Error("Invalid budget arguments");
  }

  return {
    monthlyIncome,
    months,
    total: monthlyIncome * months
  };
}

// Tool 3
async function careerAdvice(
  args: Record<string, unknown>
) {
  const goal = String(args.goal ?? "");

  return {
    goal,
    skills: [
      "TypeScript",
      "LLM APIs",
      "Agent Architecture",
      "RAG",
      "Evaluation"
    ],
    recommendation:
      "Build a custom AI agent using TypeScript."
  };
}

// Our custom tool registry.
export const tools: Record<string, Tool> = {

  searchCourses: {
    name: "searchCourses",
    description: "Search courses by topic",
    execute: searchCourses
  },

  calculateBudget: {
    name: "calculateBudget",
    description: "Calculate a budget",
    execute: calculateBudget
  },

  careerAdvice: {
    name: "careerAdvice",
    description: "Provide career advice",
    execute: careerAdvice
  }

};

// Our custom tool executor.
export async function executeTool(
  name: string,
  args: Record<string, unknown>
) {

  const selectedTool = tools[name];

  if (!selectedTool) {
    throw new Error(`Unknown tool: ${name}`);
  }

  return selectedTool.execute(args);
}
