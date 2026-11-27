import { generateJSON, generate } from "../core/llm.js";

type PeerMessage = {
  to: "career" | "education" | "funding";
  task: string;
};

async function careerAgent(task: string) {
  return generate(
    "You are a career expert.",
    task
  );
}

async function educationAgent(task: string) {
  return generate(
    "You are an education expert.",
    task
  );
}

async function fundingAgent(task: string) {
  return generate(
    "You are a funding expert.",
    task
  );
}

const agents = {
  career: careerAgent,
  education: educationAgent,
  funding: fundingAgent
};

export async function peerToPeer(
  input: string
) {

  // Initial Agent
  const initial = await careerAgent(input);

  // Ask an Agent which peer should review it.
  const message = await generateJSON<PeerMessage>(
    `
You are a peer communication coordinator.

Choose one peer to review the result.

Available peers:
career, education, funding

Return:
{
  "to": "education",
  "task": "Review this proposal..."
}
`,
    `
Original task:
${input}

Current proposal:
${initial}
`
  );

  // Agent-to-agent communication
  const peerResult = await agents[message.to](
    message.task
  );

  // Original Agent receives peer feedback
  const final = await generate(
    `
You are the original Agent.

Improve your proposal using peer feedback.
`,
    `
Original proposal:
${initial}

Peer feedback:
${peerResult}
`
  );

  return {
    initial,
    peer: message.to,
    peerResult,
    final
  };
}
