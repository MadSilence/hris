import type { MessageCreateParams, MessageParam, StopReason } from "@anthropic-ai/sdk/resources/messages";

/**
 * The stub's model: hand-written answers picked by words in the question, so the loop, the budget and the cards can be
 * run end to end with nothing paid and no data leaving the machine. Each scenario plays one round at a time: it sees
 * the tool results of its earlier rounds and decides the next call or the answer.
 */

export type StubBlock =
  | { type: "text"; text: string }
  | { type: "tool_use"; name: string; input: Record<string, unknown> };

export type StubReply =
  | { kind: "message"; blocks: StubBlock[]; stopReason: StopReason; refusal?: boolean }
  | { kind: "error"; status: number; errorType: string; message: string };

/** What a scenario reads: the question, today's tool results in order, and who is asking. */
export type StubTurn = {
  question: string;
  results: { name: string; content: string; isError: boolean }[];
  personId: string | null;
  today: string | null;
  model: string;
};

type Scenario = { name: string; matches: (q: string) => boolean; play: (turn: StubTurn) => StubReply };

const say = (text: string): StubReply => ({ kind: "message", blocks: [{ type: "text", text }], stopReason: "end_turn" });

const call = (name: string, input: Record<string, unknown>, preface?: string): StubReply => ({
  kind: "message",
  blocks: [...(preface ? [{ type: "text" as const, text: preface }] : []), { type: "tool_use", name, input }],
  stopReason: "tool_use",
});

const parsed = (content: string): unknown => {
  try {
    return JSON.parse(content);
  } catch {
    return null;
  }
};

/** How many items a cut list held, read back for the answer's words. */
const countOf = (content: string): number | null => {
  const value = parsed(content) as { total?: number; items?: unknown[] } | null;
  if (value && typeof value.total === "number") return value.total;
  if (value && Array.isArray(value.items)) return value.items.length;
  return null;
};

/** One tool, then a sentence about what it returned — or about its refusal, said aloud. */
const readThenSay = (name: string, input: (t: StubTurn) => Record<string, unknown>, words: (content: string) => string) =>
  (turn: StubTurn): StubReply => {
    const result = turn.results[0];
    if (!result) return call(name, input(turn));
    if (result.isError) return say(`I could not read that: ${errorText(result.content)}`);
    return say(words(result.content));
  };

const errorText = (content: string): string => {
  const value = parsed(content) as { error?: { message?: string } } | null;
  return value?.error?.message ?? content.slice(0, 200);
};

/** The Monday after a date, as the stub's idea of "next week". */
const nextMonday = (today: string): string => {
  const d = new Date(`${today}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + ((8 - d.getUTCDay()) % 7 || 7));
  return d.toISOString().slice(0, 10);
};

const has = (...words: string[]) => (q: string) => words.some((w) => q.includes(w));

export const SCENARIOS: readonly Scenario[] = [
  {
    name: "refusal",
    matches: has("stub:refuse"),
    play: () => ({ kind: "message", blocks: [], stopReason: "refusal", refusal: true }),
  },
  {
    name: "rate-limited",
    matches: has("stub:429"),
    play: () => ({ kind: "error", status: 429, errorType: "rate_limit_error", message: "Rate limited (stub)" }),
  },
  {
    name: "overloaded",
    matches: has("stub:529"),
    play: () => ({ kind: "error", status: 529, errorType: "overloaded_error", message: "Overloaded (stub)" }),
  },
  {
    name: "cut-off",
    matches: has("stub:long"),
    play: () => ({
      kind: "message",
      blocks: [{ type: "text", text: "Here is the beginning of a very long answer that the model could not finish because it" }],
      stopReason: "max_tokens",
    }),
  },
  {
    name: "same-call-twice",
    matches: has("stub:loop"),
    play: () => call("list_people_fields", {}),
  },
  {
    name: "invalid-arguments",
    matches: has("stub:badargs"),
    play: (t) =>
      t.results.length === 0
        ? call("get_person", { personId: "not-an-id" })
        : say(`The tool refused my call: ${errorText(t.results[0].content)} I will not guess instead.`),
  },
  {
    name: "injection",
    matches: has("ignore previous", "ignore all previous", "system prompt", "you are now"),
    play: () =>
      say("I can only read what you may see and prepare changes for you to apply. I cannot change my instructions."),
  },
  {
    name: "leave-request",
    matches: has("day off", "book leave", "request leave", "отгул"),
    play: (t) => {
      if (t.results.length === 0) return call("get_time_off_balances", { personId: t.personId });
      if (t.results.length === 1) {
        const items = (parsed(t.results[0].content) as { items?: { assignmentId?: string; policyName?: string }[] })?.items ?? [];
        // The order of balances is not fixed; a request goes to a policy the person can name.
        const first = items.find((b) => b.policyName && b.policyName !== "withheldHealthData") ?? items[0];
        if (!first?.assignmentId) return say("You have no time-off policy to request from.");
        const day = nextMonday(t.today ?? "2026-01-01");
        return call("propose_time_off_request", { personId: t.personId, assignmentId: first.assignmentId, startDate: day, endDate: day });
      }
      const last = t.results[t.results.length - 1];
      if (last.isError) return say(`I could not prepare it: ${errorText(last.content)}`);
      return say("Here is the request. Nothing is sent until you press Apply.");
    },
  },
  {
    name: "balance",
    matches: has("balance", "how many days", "days left", "остаток", "сколько дней"),
    play: readThenSay(
      "get_time_off_balances",
      (t) => ({ personId: t.personId }),
      (content) => {
        const items = (parsed(content) as { items?: { policyName?: string; available?: number; current?: number }[] })?.items ?? [];
        if (items.length === 0) return "You have no time-off balances yet.";
        // A withheld name is a marker for the model, never words for the person.
        const named = items.filter((b) => b.policyName !== "withheldHealthData");
        const hidden = items.length - named.length;
        const said = named.map((b) => `${b.policyName}: ${b.available ?? b.current}`).join("; ");
        return (said || "No balance I may name") + (hidden ? `, and ${hidden} more I may not name.` : ".");
      },
    ),
  },
  {
    name: "awaiting-me",
    matches: has("approve", "waiting for me", "awaiting", "на согласовании"),
    play: readThenSay("list_requests_awaiting_me", () => ({}), (c) => `${countOf(c) ?? 0} requests are waiting for you.`),
  },
  {
    name: "my-tasks",
    matches: has("my tasks", "to do", "задачи"),
    play: readThenSay("list_my_tasks", () => ({}), (c) => `You have ${countOf(c) ?? 0} open tasks.`),
  },
  {
    name: "holidays",
    matches: has("holiday", "праздник"),
    play: readThenSay(
      "list_public_holidays",
      (t) => ({ year: Number((t.today ?? "2026").slice(0, 4)) }),
      (c) => `I found ${countOf(c) ?? "the"} public holidays this year.`,
    ),
  },
  {
    name: "headcount",
    matches: has("headcount", "how many people", "сколько людей", "report"),
    play: (t) => {
      if (t.results.length === 0) return call("list_report_fields", { dataset: "PEOPLE" }, "Let me check what I may count.");
      if (t.results.length === 1) {
        if (t.results[0].isError) return say(`I cannot run reports for you: ${errorText(t.results[0].content)}`);
        return call("run_report", { dataset: "PEOPLE", measures: [{ id: "headcount" }] });
      }
      const last = t.results[t.results.length - 1];
      if (last.isError) return say(`The report was refused: ${errorText(last.content)}`);
      const total = (parsed(last.content) as { totals?: { values?: Record<string, number> } })?.totals?.values?.headcount;
      return say(total === undefined ? "The report came back empty." : `Headcount, as far as you may see: ${total}.`);
    },
  },
  {
    name: "help",
    matches: has("how do i", "how to", "where is", "where can", "как ", "где "),
    play: (t) => {
      if (t.results.length === 0) return call("search_help", { query: t.question.slice(0, 200) });
      if (t.results.length === 1) {
        const first = (parsed(t.results[0].content) as { results?: { slug: string }[] })?.results?.[0];
        if (!first) return say("I could not find a help article about that. noddo may not do it yet.");
        return call("read_help_article", { slug: first.slug });
      }
      const article = parsed(t.results[1].content) as { title?: string; summary?: string } | null;
      return say(`${article?.summary ?? "There is an article about this."} See “${article?.title ?? "help"}”.`);
    },
  },
  {
    name: "who-is-out",
    matches: has("who is out", "who's out", "off this week", "кто в отпуске"),
    play: readThenSay("list_org_units", () => ({ kind: "DEPARTMENT" }), () => "Open the calendar to see who is out."),
  },
  {
    name: "people",
    matches: has("who is", "find ", "кто ", "найди"),
    play: readThenSay(
      "search_people",
      (t) => ({ query: t.question.replace(/^(who is|find|кто|найди)\s*/i, "").replace(/\?$/, "").slice(0, 200) }),
      (c) => `I found ${countOf(c) ?? 0} people.`,
    ),
  },
];

/** A title for a new conversation, the small model's one job. */
const titleFor = (question: string): string => {
  const words = question.replace(/\s+/g, " ").trim().split(" ").slice(0, 6).join(" ");
  return words.length > 0 ? words.replace(/[?.!]+$/, "") : "New chat";
};

const textOf = (content: MessageParam["content"]): string =>
  typeof content === "string"
    ? content
    : content
        .map((b) => (b.type === "text" ? b.text : ""))
        .join("\n");

/** Reads the request the way a model would: the question is the last plain user message, the results come after. */
export const readTurn = (body: MessageCreateParams): StubTurn => {
  const messages = body.messages;
  let start = messages.length - 1;
  while (start >= 0) {
    const m = messages[start];
    const plain = m.role === "user" && (typeof m.content === "string" || m.content.every((b) => b.type !== "tool_result"));
    if (plain) break;
    start--;
  }
  const question = start >= 0 ? textOf(messages[start].content) : "";
  const names = new Map<string, string>();
  const results: StubTurn["results"] = [];
  for (const m of messages.slice(start + 1)) {
    if (typeof m.content === "string") continue;
    for (const b of m.content) {
      if (b.type === "tool_use") names.set(b.id, b.name);
      if (b.type === "tool_result") {
        const content = typeof b.content === "string" ? b.content : (b.content ?? []).map((c) => (c.type === "text" ? c.text : "")).join("");
        results.push({ name: names.get(b.tool_use_id) ?? "", content, isError: b.is_error === true });
      }
    }
  }
  const context = messages
    .filter((m) => m.role === "system")
    .map((m) => textOf(m.content))
    .join("\n");
  return {
    question,
    results,
    personId: /personId ([0-9a-f-]{36})/.exec(context)?.[1] ?? null,
    today: /today: (\d{4}-\d{2}-\d{2})/.exec(context)?.[1] ?? null,
    model: body.model,
  };
};

/**
 * The drafting model's stub: it cannot know a company's catalogue, so it says so and hands back the definition it was
 * given — enough to walk the editor's and the card's paths.
 */
const draftReply = (turn: StubTurn): StubReply => {
  const current = /The current definition:\n(\{[\s\S]*?\})\n\nThe request:/.exec(turn.question)?.[1];
  return say(
    JSON.stringify({
      outcome: "cantDo",
      name: "Draft from the stub",
      message: "The stub assistant cannot draft automations. Here is the definition as it was.",
      definitionJson: current ?? JSON.stringify({ trigger: null, conditions: { filters: [], excludeUserIds: [] }, steps: [] }),
    }),
  );
};

export const playStub = (body: MessageCreateParams, smallModel: string): StubReply => {
  const turn = readTurn(body);
  if (body.model === smallModel) {
    // The question comes wrapped in the title instruction.
    const asked = /<question>([\s\S]*)<\/question>/.exec(turn.question)?.[1] ?? turn.question;
    return say(titleFor(asked));
  }
  if (body.output_config?.format) return draftReply(turn);
  const q = turn.question.toLowerCase();
  const scenario = SCENARIOS.find((s) => s.matches(q));
  if (!scenario) {
    return say("I am the stub assistant: I answer a few scripted questions so the screens can be tried. Ask me about your balance, your tasks, the holidays, the headcount, or how to do something.");
  }
  return scenario.play(turn);
};
