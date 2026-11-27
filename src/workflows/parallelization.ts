import { generate } from "../core/llm.js";

export async function parallelization(input: string) {

  const [summary, analysis, risks] = await Promise.all([

    generate(
      "Summarize the request.",
      input
    ),

    generate(
      "Analyze the request in detail.",
      input
    ),

    generate(
      "Identify risks and missing information.",
      input
    )

  ]);

  // Aggregation
  const final = await generate(
    "Combine these results into one comprehensive answer.",
    JSON.stringify({
      summary,
      analysis,
      risks
    })
  );

  return final;
}
