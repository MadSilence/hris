import type { Operation } from "../operation";

type DraftAgentArgs = { name: string; watches: string; tellsWhen: string; tellsIn?: ("inbox" | "email" | "chat")[] };

/** An agent drafted in the chat, as its card draws it. */
export type AgentCard = { name: string; watches: string; tellsWhen: string; tellsIn: ("inbox" | "email" | "chat")[] };

/**
 * Drafts an agent — something that watches and tells the person — as a card. An agent lives in the person's own browser
 * until they turn it on there, so nothing is stored on the server and nothing waits for Apply.
 */
export const draftAgent: Operation<DraftAgentArgs> = {
  name: "draft_agent",
  description:
    "Drafts an agent: it watches something for the person and tells them when it happens (\"tell me when someone's contract is about to end\"). Use it when the person wants to be told; use draft_automation when they want something done (tasks, messages to others). Shown as a card; nothing runs until the person turns it on. Write the fields in the person's language, short: name (a few words), watches (what it looks at), tellsWhen (the moment it speaks up), tellsIn (where — inbox unless they named email or chat).",
  kind: "propose",
  doors: ["panel"],
  health: "none",
  inputSchema: {
    type: "object",
    properties: {
      name: { type: "string", maxLength: 80 },
      watches: { type: "string", maxLength: 200 },
      tellsWhen: { type: "string", maxLength: 200 },
      tellsIn: { type: "array", items: { type: "string", enum: ["inbox", "email", "chat"] }, maxItems: 3 },
    },
    required: ["name", "watches", "tellsWhen"],
    additionalProperties: false,
  },
  handler: async (args) => {
    const tellsIn = args.tellsIn && args.tellsIn.length > 0 ? [...new Set(args.tellsIn)] : ["inbox" as const];
    const agent: AgentCard = { name: args.name.trim(), watches: args.watches.trim(), tellsWhen: args.tellsWhen.trim(), tellsIn };
    return { agent, note: "Shown to the person as a card. Nothing runs until they turn it on." };
  },
};
