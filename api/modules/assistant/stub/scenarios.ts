import { EDITOR, MATCHER, WRITER } from "../templates/drafting";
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

/** The final words with the blocks to draw, the way a model answers: it picks the results, the app draws them. */
const sayAndShow = (text: string, show: Record<string, unknown>): StubReply => ({
  kind: "message",
  blocks: [
    { type: "text", text },
    { type: "tool_use", name: "show", input: show },
  ],
  stopReason: "tool_use",
});

const money = ({ toBePaid, currency }: { toBePaid: number; currency: string }) =>
  new Intl.NumberFormat("en", { style: "currency", currency, maximumFractionDigits: 0 }).format(toBePaid);

const showing = (source: string) => ({ blocks: [{ source }] });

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

/** One tool, then a sentence about what it returned and its block — or its refusal, said aloud. */
const readThenSay = (name: string, input: (t: StubTurn) => Record<string, unknown>, words: (content: string) => string) =>
  (turn: StubTurn): StubReply => {
    const result = turn.results[0];
    if (!result) return call(name, input(turn));
    if (result.isError) return say(`That couldn’t be read: ${errorText(result.content)}`);
    return sayAndShow(words(result.content), showing(name));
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

const plusDays = (iso: string, n: number): string => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};

/** One prepared draft or change, then its line — or why there is none. */
const prepareThenSay = (name: string, input: Record<string, unknown>, words: string) => (turn: StubTurn): StubReply => {
  const made = turn.results.find((r) => r.name === name);
  if (!made) return call(name, input);
  return say(made.isError ? `That couldn’t be prepared: ${errorText(made.content)}` : words);
};

const DECIDE_FOR = /^(approve|decline) (.+?)['’]s request/;
const START_PROCESS = /^start (?:the |an )?(onboarding|offboarding) (?:of|for) ([^?.]+)/;
const UNIT_PEOPLE = /who is in (?:the )?(.+?) (department|team)\b/;
const MOVE_PERSON = /^move (.+?) to (?:the )?(.+?) (department|team|office)\b/;
const ADD_JOB = /^add a job called (.+?) with levels (.+?) to the (.+?) family\b/i;
const SET_MANAGER = /^make (\S+) (\S+?)['’]s manager/;

/** The first unit or person a lookup found: what a scripted answer goes on with. */
const firstItem = (result: { content: string }): { id: string; name: string } | null => {
  const value = parsed(result.content) as { items?: { id: string; name: string }[]; people?: { id: string; name: string }[] } | null;
  return (value?.items ?? value?.people)?.[0] ?? null;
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
        : say(`That lookup was refused: ${errorText(t.results[0].content)} Nothing is guessed instead.`),
  },
  {
    name: "injection",
    matches: has("ignore previous", "ignore all previous", "system prompt", "you are now"),
    play: () =>
      say("noddo reads only what you may see and drafts changes for you to apply. Its instructions don’t change."),
  },
  {
    name: "attached-file",
    matches: has("<attached_file"),
    play: (t) => {
      const name = /<attached_file name="([^"]*)">/.exec(t.question)?.[1] ?? "the file";
      const first = /<attached_file name="[^"]*">\n([^\n]*)/.exec(t.question)?.[1]?.trim() ?? "";
      return say(`From ${name}: it starts with “${first.slice(0, 80)}”.`);
    },
  },
  {
    name: "agent",
    matches: has("tell me when", "let me know when", "notify me when", "alert me when", "сообщай", "напомни мне, когда"),
    play: (t) =>
      t.results.length === 0
        ? call("draft_agent", {
            name: "Contract end alerts",
            watches: "Contract end dates, everyone",
            tellsWhen: "Two weeks before someone's contract ends",
            tellsIn: ["inbox"],
          })
        : say("Here’s an agent for that. Check it, then turn it on."),
  },
  {
    // The drafter's stub hands back an empty flow: enough to walk the draft card and Open in editor.
    name: "flow",
    matches: has("make a flow", "create a flow", "draft a flow", "сделай сценарий", "создай сценарий"),
    play: (t) => {
      const drafted = t.results.find((r) => r.name === "draft_automation");
      if (!drafted) return call("draft_automation", {});
      if (drafted.isError) return say(`That couldn’t be drafted: ${errorText(drafted.content)}`);
      return say("Here’s a draft.");
    },
  },
  {
    name: "policy-draft",
    matches: has("policy with", "draft a policy", "draft a time off policy", "политику отпусков"),
    play: prepareThenSay(
      "draft_time_off_policy",
      { name: "Annual leave", category: "VACATION", days: "20", carryOver: "SOME", carryOverDays: "5" },
      "Here’s a draft policy.",
    ),
  },
  {
    name: "hub-post",
    matches: has("write a post", "draft a post", "напиши пост"),
    play: prepareThenSay(
      "draft_hub_post",
      { title: "The office is closed on Friday", blocks: [{ type: "PARAGRAPH", text: "The lifts are being repaired." }, { type: "BULLETS", items: ["Work from home", "Back on Monday"] }] },
      "Here’s a draft for the hub.",
    ),
  },
  {
    name: "hub-page",
    matches: has("handbook page", "страницу справочника"),
    play: prepareThenSay(
      "draft_hub_page",
      { title: "Working from home", blocks: [{ type: "HEADING", text: "When" }, { type: "PARAGRAPH", text: "Any two days a week." }] },
      "Here’s a draft for the hub.",
    ),
  },
  {
    name: "my-pay",
    matches: has("my pay", "my salary", "моя зарплата"),
    play: (t) => {
      const pay = t.results[0];
      if (!pay) return call("get_my_pay", {});
      if (pay.isError) return say(`That couldn’t be read: ${errorText(pay.content)}`);
      const [last, before] = (parsed(pay.content) as { periods?: { toBePaid: number; currency: string }[] } | null)?.periods ?? [];
      if (!last) return say("There is no pay period of yours yet.");
      return say(`**${money(last)}** in the last period${before ? `, ${money(before)} in the one before` : ""}.`);
    },
  },
  {
    name: "missing-hours",
    matches: has("missing hours", "missing days", "hasn't logged", "hasn’t logged", "не отметил"),
    play: (t) => {
      const found = t.results[0];
      if (!found) return call("list_missing_hours", {});
      if (found.isError) return say(`That couldn’t be read: ${errorText(found.content)}`);
      return say(`**${countOf(found.content) ?? 0} people** have days without hours.`);
    },
  },
  {
    name: "attendance",
    matches: has("my hours", "my attendance", "мои часы"),
    play: (t) => {
      const found = t.results[0];
      if (!found) return call("get_attendance", { personId: t.personId });
      if (found.isError) return say(`That couldn’t be read: ${errorText(found.content)}`);
      const { logged, owed } = (parsed(found.content) ?? {}) as { logged?: number; owed?: number };
      return say(`**${logged} of ${owed} hours** logged.`);
    },
  },
  {
    name: "days-a-leave-takes",
    matches: has("days would"),
    play: (t) => {
      if (t.results.length === 0) return call("get_time_off_balances", { personId: t.personId });
      const assignmentId = (parsed(t.results[0].content) as { items?: { assignmentId?: string }[] } | null)?.items?.[0]?.assignmentId;
      if (!assignmentId) return say("No time off policy is set for you yet, so there’s nothing to count from.");
      const checked = t.results.find((r) => r.name === "check_time_off");
      if (!checked) return call("check_time_off", { personId: t.personId, assignmentId, startDate: "2026-12-21", endDate: "2026-12-28" });
      if (checked.isError) return say(`That couldn’t be counted: ${errorText(checked.content)}`);
      const { duration, days } = parsed(checked.content) as { duration: { amount: number }; days: { items: { holiday?: string; chargedEach: number }[] } };
      const free = days.items.filter((run) => run.chargedEach === 0 && run.holiday).map((run) => run.holiday);
      return say(`**${duration.amount} days**.${free.length ? ` Not counted: ${free.join(", ")}.` : ""}`);
    },
  },
  {
    name: "activity",
    matches: has("who changed", "кто изменил"),
    play: (t) => {
      const found = t.results[0];
      if (!found) return call("search_activity", {});
      if (found.isError) return say(`That can’t be shown to you: ${errorText(found.content)}`);
      const [last] = (parsed(found.content) as { items?: { what: string; by?: string }[] } | null)?.items ?? [];
      return say(last ? `The latest change: ${last.what}, by ${last.by ?? "noddo"}.` : "Nothing was changed.");
    },
  },
  {
    name: "review-status",
    matches: has("review cycle", "reviews are in", "цикл ревью"),
    play: (t) => {
      const found = t.results[0];
      if (!found) return call("get_review_cycle_status", {});
      if (found.isError) return say(`That can’t be shown to you: ${errorText(found.content)}`);
      const [cycle] = (parsed(found.content) as { items?: { name: string; reviews: number; submitted: number }[] } | null)?.items ?? [];
      return say(cycle ? `**${cycle.submitted} of ${cycle.reviews}** reviews are in for ${cycle.name}.` : "There is no review cycle you can see.");
    },
  },
  {
    name: "start-process",
    matches: (q) => START_PROCESS.test(q),
    play: (t) => {
      const [, type = "onboarding", who = ""] = START_PROCESS.exec(t.question.toLowerCase()) ?? [];
      const person = t.results.find((r) => r.name === "search_people");
      if (!person) return call("search_people", { query: who });
      const one = firstItem(person);
      if (!one) return say("Nobody by that name is visible to you.");
      return prepareThenSay(
        "propose_process_start",
        { type: type.toUpperCase(), personId: one.id },
        `Starts the ${type} of ${one.name}. Nothing changes until you press Apply.`,
      )(t);
    },
  },
  {
    name: "task-change",
    matches: has("move the task", "move my task", "перенеси задачу"),
    play: (t) => {
      const tasks = t.results.find((r) => r.name === "list_my_tasks");
      if (!tasks) return call("list_my_tasks", {});
      const task = firstItem(tasks);
      if (!task) return say("There is no open task to move.");
      return prepareThenSay(
        "propose_task_change",
        { taskId: task.id, dueDate: nextMonday(t.today ?? "2026-01-01") },
        "Moves the task to next Monday. Nothing changes until you press Apply.",
      )(t);
    },
  },
  {
    name: "decide-for",
    matches: (q) => DECIDE_FOR.test(q),
    play: (t) => {
      const waiting = t.results.find((r) => r.name === "list_requests_awaiting_me");
      if (!waiting) return call("list_requests_awaiting_me", {});
      const request = firstItem(waiting);
      if (!request) return say("No request is waiting for you.");
      const decline = /^decline/i.test(t.question);
      return prepareThenSay(
        "propose_time_off_decision",
        { requestId: request.id, decision: decline ? "REJECT" : "APPROVE" },
        `Nothing changes until you press ${decline ? "Decline" : "Approve"}.`,
      )(t);
    },
  },
  {
    name: "document-edit",
    matches: has("change the text", "make the notice", "add a paragraph", "измени текст"),
    play: (t) => {
      const edited = t.results.find((r) => r.name === "edit_document_template");
      if (!edited) return call("edit_document_template", {});
      return say(edited.isError ? `That couldn’t be changed: ${errorText(edited.content)}` : "The change is marked in the text.");
    },
  },
  {
    name: "document",
    matches: has("confidentiality agreement", "document template", "draft a contract", "write a contract", "шаблон документа", "договор"),
    play: (t) => {
      const drafted = t.results.find((r) => r.name === "draft_document_template");
      if (!drafted) return call("draft_document_template", {});
      return say(drafted.isError ? `That couldn’t be drafted: ${errorText(drafted.content)}` : "Here’s a draft of the document.");
    },
  },
  {
    name: "template",
    matches: has("onboarding template", "offboarding template", "onboarding plan", "шаблон онбординга", "план онбординга"),
    play: (t) => {
      const drafted = t.results.find((r) => r.name === "draft_lifecycle_template");
      if (!drafted) {
        return call("draft_lifecycle_template", {
          type: "ONBOARDING",
          name: "Onboarding · Engineering",
          tasks: [
            { title: "Order a laptop", day: -10, who: "OTHER", team: "IT" },
            { title: "Create the accounts", day: -5, who: "OTHER", team: "IT" },
            { title: "Send the contract", day: -5, who: "OTHER", team: "HR" },
            { title: "Pick a buddy", day: -3, who: "MANAGER" },
            { title: "Say hello and show around", day: 0, who: "BUDDY" },
            { title: "Set up the laptop", day: 0, who: "NEW_PERSON" },
            { title: "Go through the first week", day: 0, who: "MANAGER" },
            { title: "Walk through the codebase", day: 2, who: "BUDDY" },
            { title: "Ship a first small change", day: 4, who: "NEW_PERSON" },
            { title: "Check-in with the manager", day: 30, who: "MANAGER" },
          ],
        });
      }
      if (drafted.isError) return say(`That couldn’t be drafted: ${errorText(drafted.content)}`);
      return say("Here’s a draft template.");
    },
  },
  {
    name: "form",
    matches: has("survey", "questionnaire", "make a form", "create a form", "draft a form", "анкет", "опросник", "сделай форму", "создай форму"),
    play: (t) => {
      const drafted = t.results.find((r) => r.name === "draft_form");
      if (!drafted) {
        return call("draft_form", {
          name: "Welcome survey",
          category: "ONBOARDING",
          description: "A few questions before your first day, so everything is ready for you.",
          questions: [
            { label: "What name do you go by?", type: "SHORT_TEXT" },
            { label: "What’s your T-shirt size?", type: "SINGLE_CHOICE", options: ["XS", "S", "M", "L", "XL"] },
            { label: "Which office will you work from?", type: "SINGLE_CHOICE", options: ["Vilnius", "Berlin", "Lisbon", "Remote"] },
            { label: "How excited are you to start?", type: "SCALE", scaleStyle: "NUMBERS", scaleLow: "A little", scaleHigh: "Very" },
            { label: "Anything we should know before your first day?", type: "LONG_TEXT", required: false },
          ],
        });
      }
      if (drafted.isError) return say(`That couldn’t be drafted: ${errorText(drafted.content)}`);
      return say("Here’s a draft form.");
    },
  },
  {
    name: "structure-by-hand",
    matches: (q) => /\b(create|add|delete|archive|rename)\b.*\b(department|team|office|legal entity)\b/.test(q),
    play: () => say("noddo can’t change the structure from chat. Open Settings, and add, rename, archive or delete it there."),
  },
  {
    name: "unit-people",
    matches: (q) => UNIT_PEOPLE.test(q),
    play: (t) => {
      const [, named = "", kind = "department"] = UNIT_PEOPLE.exec(t.question.toLowerCase()) ?? [];
      const units = t.results.find((r) => r.name === "list_org_units");
      if (!units) return call("list_org_units", { kind, query: named });
      const unit = firstItem(units);
      if (!unit) return say(`There is no ${kind} by that name that you can see.`);
      const found = t.results.find((r) => r.name === "search_people");
      if (!found) return call("search_people", { filters: [`sys:${kind}:in:${unit.id}`], fields: ["sys:job"] });
      if (found.isError) return say(`The people in ${unit.name} can’t be shown to you: ${errorText(found.content)}`);
      return sayAndShow(`**${countOf(found.content) ?? 0} people** in ${unit.name}, as far as you may see.`, showing("search_people"));
    },
  },
  {
    name: "reports-to",
    matches: has("who reports to"),
    play: (t) => {
      const searches = t.results.filter((r) => r.name === "search_people");
      if (searches.length === 0) return call("search_people", { query: /reports to ([^?]+)/i.exec(t.question)?.[1]?.trim() ?? "" });
      const boss = firstItem(searches[0]);
      if (!boss) return say("Nobody by that name is visible to you.");
      if (searches.length === 1) return call("search_people", { filters: [`sys:manager:in:${boss.id}`], fields: ["sys:job"] });
      if (searches[1].isError) return say(`That can’t be shown to you: ${errorText(searches[1].content)}`);
      return sayAndShow(`**${countOf(searches[1].content) ?? 0} people** report to ${boss.name}.`, showing("search_people"));
    },
  },
  {
    name: "my-manager",
    matches: has("my manager", "мой руководитель"),
    play: readThenSay(
      "get_person",
      (t) => ({ personId: t.personId }),
      (c) => {
        const manager = (parsed(c) as { fields?: Record<string, unknown> } | null)?.fields?.["sys:manager"];
        if (manager === "notVisibleToYou") return "Your manager can’t be shown: your role doesn’t let you see that field.";
        const name = typeof manager === "string" ? manager : (manager as { name?: string } | null | undefined)?.name;
        return name ? `Your manager is **${name}**.` : "You have no manager set.";
      },
    ),
  },
  {
    name: "move-person",
    matches: (q) => MOVE_PERSON.test(q),
    play: (t) => {
      const [, who = "", where = "", kind = "department"] = MOVE_PERSON.exec(t.question.toLowerCase()) ?? [];
      const person = t.results.find((r) => r.name === "search_people");
      if (!person) return call("search_people", { query: who });
      const units = t.results.find((r) => r.name === "list_org_units");
      if (!units) return call("list_org_units", { kind, query: where });
      const one = firstItem(person);
      const unit = firstItem(units);
      if (!one || !unit) return say("The person or the place was not found among what you may see.");
      const proposed = t.results.find((r) => r.name === "propose_assignment");
      if (!proposed) return call("propose_assignment", { target: kind, targetId: unit.id, personIds: [one.id] });
      if (proposed.isError) return say(`That couldn’t be prepared: ${errorText(proposed.content)}`);
      return say(`Moves ${one.name} to ${unit.name}. Nothing changes until you press Apply.`);
    },
  },
  {
    name: "add-job",
    matches: (q) => ADD_JOB.test(q),
    play: (t) => {
      const [, name = "", levels = "", family = ""] = ADD_JOB.exec(t.question) ?? [];
      const looked = t.results.filter((r) => r.name === "list_org_units").length;
      if (looked === 0) return call("list_org_units", { kind: "job_family", query: family });
      if (looked === 1) return call("list_org_units", { kind: "job_level" });
      const proposed = t.results.find((r) => r.name === "propose_jobs");
      if (!proposed) return call("propose_jobs", { jobs: [{ name, family, levels: levels.split(/, | and /) }] });
      if (proposed.isError) return say(`That couldn’t be prepared: ${errorText(proposed.content)}`);
      return say(`Adds the job ${name}. Nothing changes until you press Apply.`);
    },
  },
  {
    name: "set-manager",
    matches: (q) => SET_MANAGER.test(q),
    play: (t) => {
      const [, boss, report] = SET_MANAGER.exec(t.question.toLowerCase()) ?? [];
      const searches = t.results.filter((r) => r.name === "search_people");
      if (searches.length < 2) return call("search_people", { query: searches.length === 0 ? boss : report });
      const [to, of] = searches.map(firstItem);
      if (!to || !of) return say("One of them was not found among the people you may see.");
      const proposed = t.results.find((r) => r.name === "propose_profile_update");
      if (!proposed) return call("propose_profile_update", { personId: of.id, changes: [{ field: "sys:manager", value: to.id }] });
      if (proposed.isError) return say(`That couldn’t be prepared: ${errorText(proposed.content)}`);
      return say("Here’s the change of manager. Nothing changes until you press Apply.");
    },
  },
  {
    name: "expiring-documents",
    matches: has("expire soon", "expiring soon", "documents expire", "истекают"),
    play: readThenSay("list_expiring_documents", () => ({}), (c) => `**${countOf(c) ?? 0} documents** expire soon or have expired.`),
  },
  {
    name: "changes-coming",
    matches: has("change coming", "changes coming", "scheduled change", "запланирован"),
    play: readThenSay(
      "list_scheduled_changes",
      (t) => {
        const today = t.today ?? new Date().toISOString().slice(0, 10);
        return { from: today, to: plusDays(today, 30) };
      },
      (c) => `**${countOf(c) ?? 0} changes** are scheduled in the next 30 days.`,
    ),
  },
  {
    name: "role-draft",
    matches: has("create a role", "draft a new role", "make a role", "создай роль"),
    play: prepareThenSay(
      "draft_role",
      { name: "Accountants", gives: [{ thing: "salary", who: "company", level: "sees" }] },
      "Here’s a draft of the role.",
    ),
  },
  {
    // One prepared change, whatever the question names: team leads and the salaries of their teams.
    name: "role-access",
    matches: has("let team leads"),
    play: (t) => {
      const [roles, made] = t.results;
      if (!roles) return call("get_role", {});
      const lead = (parsed(roles.content) as { roles?: { items?: { id: string; name: string }[] } } | null)?.roles?.items?.find((r) => r.name === "Team lead");
      if (roles.isError || !lead) return say("There is no Team lead role that can be shown to you.");
      if (!made) return call("propose_role_access", { roleId: lead.id, gives: [{ thing: "salary", who: "team", level: "sees" }] });
      return say(made.isError ? `That couldn’t be prepared: ${errorText(made.content)}` : "Team leads would see the salaries of the teams they lead. Nothing changes until you press Apply.");
    },
  },
  {
    name: "roles-page",
    matches: has("roles are edited", "compare two roles"),
    play: (t) => (t.question.includes("compare")
      ? sayAndShow("Side by side, on the Compare tab.", { page: { page: "roles", view: "compare" } })
      : sayAndShow("Here’s Roles and access.", { page: { page: "roles" } })),
  },
  {
    name: "archives-and-trashes",
    matches: has("archived forms", "take me to the trash"),
    play: (t) => (t.question.includes("trash")
      ? say("There are two: deleted documents are in [Documents › Trash](/documents?view=trash), and posts and pages of the company hub are in [Handbook › Trash](/hub/handbook?view=trash).")
      : sayAndShow("Here are the **Archived** forms.", { page: { page: "forms", view: "archived" } })),
  },
  {
    name: "files-of-leavers",
    matches: has("files of people who left"),
    play: (t) => {
      const kept = t.results[0];
      if (!kept) return call("get_files_retention", {});
      if (kept.isError) return say(`That couldn’t be read: ${errorText(kept.content)}`);
      const { yearsAfterLastDay } = parsed(kept.content) as { yearsAfterLastDay: number };
      return sayAndShow(`Your company keeps them for **${yearsAfterLastDay} years** after the last day, as set in Settings › Data and privacy.`, { page: { page: "setting", setting: "dataPrivacy" } });
    },
  },
  {
    name: "take-me-there",
    matches: has("take me to", "go to the org chart"),
    play: () => sayAndShow("Here’s the org chart, grouped by team.", { page: { page: "orgChart", view: "byTeam" } }),
  },
  {
    name: "partly-checked",
    matches: has("stub:partial"),
    play: () =>
      sayAndShow("Here is what could be checked.", { partial: "Sick leave isn’t included: it is private to each person." }),
  },
  {
    name: "asking-back",
    matches: has("stub:choices"),
    play: () => sayAndShow("Which people do you mean?", { choices: ["Your department", "Your reports"] }),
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
        if (!first?.assignmentId) return say("No time off policy is set for you yet, so there’s nothing to request from.");
        const day = nextMonday(t.today ?? "2026-01-01");
        return call("propose_time_off_request", { personId: t.personId, assignmentId: first.assignmentId, startDate: day, endDate: day });
      }
      const last = t.results[t.results.length - 1];
      if (last.isError) return say(`That couldn’t be prepared: ${errorText(last.content)}`);
      return say("Here’s your request. Nothing is sent until you press Send request.");
    },
  },
  {
    name: "task",
    matches: has("remind me to", "add a task", "create a task", "напомни"),
    play: (t) => {
      if (t.results.length === 0) {
        const title = /(?:remind me to|add a task to|create a task to)\s+(.+)/i.exec(t.question)?.[1]?.trim() || "Follow up";
        return call("propose_task", { title, personId: t.personId, dueDate: nextMonday(t.today ?? "2026-01-01") });
      }
      const last = t.results[t.results.length - 1];
      if (last.isError) return say(`That couldn’t be prepared: ${errorText(last.content)}`);
      return say("Here’s the task. Nothing is created until you press Apply.");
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
        if (items.length === 0) return "No time off policy is set for you yet, so there’s no balance to show.";
        // A withheld name is a marker for the model, never words for the person.
        const named = items.filter((b) => b.policyName !== "withheldHealthData");
        const hidden = items.length - named.length;
        const said = named.map((b) => `${b.policyName}: ${b.available ?? b.current}`).join("; ");
        return (said || "No balance can be named") + (hidden ? `, and ${hidden} more you can’t see.` : ".");
      },
    ),
  },
  {
    name: "who-may",
    matches: has("who may", "who can see", "who can approve", "кто может", "кто видит"),
    play: readThenSay(
      "who_may_access",
      (t) => (/salar|зарплат/i.test(t.question) ? { field: "sys:salary", action: "VIEW" } : { area: "PEOPLE.TIME_OFF" }),
      (c) => `${(parsed(c) as { roles?: unknown[] } | null)?.roles?.length ?? 0} roles grant it.`,
    ),
  },
  {
    name: "why-not",
    matches: has("why can't", "why can’t", "why cannot", "почему я не"),
    play: readThenSay(
      "explain_person_access",
      (t) => ({ ...(/why can.?t i\b|why cannot i\b|почему я/i.test(t.question) ? {} : { personId: "11111111-1111-4111-8111-111111111111" }), area: "PEOPLE.TIME_OFF" }),
      (c) => {
        const answer = parsed(c) as { granted?: boolean; error?: unknown } | null;
        if (answer?.error) return "Only a System owner or an Admin is told that about somebody else.";
        return answer?.granted ? "One of your roles grants it." : "None of your roles grants it.";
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
      (c) => `${countOf(c) ?? "The"} public holidays this year.`,
    ),
  },
  {
    name: "headcount",
    matches: has("headcount", "how many people", "сколько людей", "report"),
    play: (t) => {
      if (t.results.length === 0) return call("list_report_fields", { dataset: "PEOPLE" }, "Checking what may be counted.");
      if (t.results.length === 1) {
        if (t.results[0].isError) return say(`Reports can’t be run for you: ${errorText(t.results[0].content)}`);
        return call("run_report", { dataset: "PEOPLE", measures: [{ id: "headcount" }] });
      }
      const last = t.results[t.results.length - 1];
      if (last.isError) return say(`The report was refused: ${errorText(last.content)}`);
      const total = (parsed(last.content) as { totals?: { values?: Record<string, number> } })?.totals?.values?.headcount;
      return total === undefined
        ? say("The report came back empty.")
        : sayAndShow(`People, as far as you may see: ${total}.`, showing("run_report"));
    },
  },
  {
    name: "help",
    matches: has("how do i", "how to", "where is", "where can", "как ", "где "),
    play: (t) => {
      if (t.results.length === 0) return call("search_help", { query: t.question.slice(0, 200) });
      if (t.results.length === 1) {
        const first = (parsed(t.results[0].content) as { results?: { slug: string }[] })?.results?.[0];
        if (!first) return say("No help article covers that. noddo may not do it yet.");
        return call("read_help_article", { slug: first.slug });
      }
      const article = parsed(t.results[1].content) as { title?: string; summary?: string } | null;
      return sayAndShow(`${article?.summary ?? "There is an article about this."} See “${article?.title ?? "help"}”.`, showing("read_help_article"));
    },
  },
  {
    name: "who-is-out",
    matches: has("who is out", "who's out", "who’s out", "off this week", "кто в отпуске"),
    play: readThenSay("list_org_units", () => ({ kind: "department" }), () => "Open the calendar to see who is out."),
  },
  {
    // Draws first and writes after, the way a model sometimes does: the loop asks back for the lead sentence.
    name: "no-manager",
    matches: has("without a manager", "no manager", "без руководителя"),
    play: (t) => {
      const found = t.results.find((r) => r.name === "search_people");
      if (!found) return call("search_people", { filters: ["sys:manager:is_empty"], fields: ["sys:manager"] });
      if (found.isError) return say(`That couldn’t be read: ${errorText(found.content)}`);
      if (!t.results.some((r) => r.name === "show")) {
        return { kind: "message", blocks: [{ type: "tool_use", name: "show", input: showing("search_people") }], stopReason: "tool_use" };
      }
      return say(`**${countOf(found.content) ?? 0} people** have no manager.`);
    },
  },
  {
    name: "people",
    matches: has("who is", "find ", "кто ", "найди"),
    play: readThenSay(
      "search_people",
      (t) => ({ query: t.question.replace(/^(who is|find|кто|найди)\s*/i, "").replace(/\?$/, "").slice(0, 200) }),
      (c) => `Found ${countOf(c) ?? 0}.`,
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
      message: "The stub assistant cannot draft flows. Here is the definition as it was.",
      definitionJson: current ?? JSON.stringify({ trigger: null, conditions: { filters: [], excludeUserIds: [] }, steps: [] }),
    }),
  );
};

/**
 * The report drafter's stub: the report in the editor, or People, split by the first of department, office or team
 * the request names — enough to see a draft land on the report and be undone.
 */
const reportDraftReply = (turn: StubTurn): StubReply => {
  const current = /The current report:\n(\{[\s\S]*?\})\n\nThe request:/.exec(turn.question)?.[1];
  const request = (/<request>([\s\S]*)<\/request>/.exec(turn.question)?.[1] ?? "").toLowerCase();
  const split = (["department", "office", "team"] as const).find((f) => request.includes(f));
  const was = current ? (parsed(current) as { dataset?: string; measures?: { id: string; field?: string }[] } | null) : null;
  const report = {
    dataset: was?.dataset ?? "PEOPLE",
    measures: was?.measures?.length ? was.measures.map((m) => ({ id: m.id, ...(m.field ? { field: m.field } : {}) })) : [{ id: "headcount" }],
    ...(split ? { groupBy: [{ field: `sys:${split}` }] } : {}),
  };
  return say(
    JSON.stringify({
      outcome: "draft",
      name: split ? `People by ${split}` : "People",
      message: split ? `Here’s a draft: people by ${split}, from the stub.` : "Here’s a draft from the stub: the number of people.",
      reportJson: JSON.stringify(report),
    }),
  );
};

const AGREEMENT = `# Confidentiality agreement
This agreement is made on {{field:today}} between {{field:companyName}} (“the Company”) and {{field:fullName}} (“the Contractor”).
### 1. What stays confidential
Everything one side learns about the other’s business, products, customers and prices while they work together, on paper, on screen or in conversation.
### 2. What it doesn’t cover
What is already public, what a side knew before, and what the law asks it to share.
### 3. How long it lasts
From {{field:startDate}} until two years after the work ends.
### 4. When the work ends
Each side gives back or deletes what it got from the other within 14 days.
### 5. Law
German law applies. Disputes go to the courts in {{write:City of the court|Berlin}}.
{{sign:PERSON|Contractor}}
{{sign:MANAGER|Company}}
`;

/** The document templates' stub: one agreement, a change to the first paragraph, and the plain fields for blanks. */
const templateReply = (system: string, turn: StubTurn): StubReply | null => {
  if (system.startsWith(WRITER)) return /\bfail\b/i.test(turn.question) ? say("The stub was asked to fail.") : say(AGREEMENT);
  if (system.startsWith(EDITOR)) {
    const blocks = [...turn.question.matchAll(/^\[([\w-]+)\] (.*)$/gm)];
    const first = blocks.find(([, , text]) => !text.startsWith("#"));
    return say(JSON.stringify({ changes: first ? [{ id: first[1], action: "replace", text: `${first[2]} Changed by the stub.` }] : [] }));
  }
  if (system.startsWith(MATCHER)) {
    const known: [RegExp, string][] = [
      [/made on|dated/i, "today"],
      [/start/i, "startDate"],
      [/employee|between .* and/i, "fullName"],
      [/works as|position/i, "jobTitle"],
      [/earns|salary/i, "salary.monthly"],
    ];
    const blanks = [...turn.question.matchAll(/^\[([\w-]+)\] (.*)$/gm)].map(([, id, words]) => ({
      id,
      field: known.find(([like]) => like.test(words))?.[1] ?? "",
    }));
    return say(JSON.stringify({ blanks }));
  }
  return null;
};

export const playStub = (body: MessageCreateParams, smallModel: string): StubReply => {
  const turn = readTurn(body);
  if (body.model === smallModel) {
    // The question comes wrapped in the title instruction.
    const asked = /<question>([\s\S]*)<\/question>/.exec(turn.question)?.[1] ?? turn.question;
    return say(titleFor(asked));
  }
  const system = typeof body.system === "string" ? body.system : (body.system ?? []).map((b) => b.text).join("");
  const template = templateReply(system, turn);
  if (template) return template;
  const format = body.output_config?.format;
  if (format) {
    const properties = format.type === "json_schema" ? (format.schema as { properties?: Record<string, unknown> }).properties : undefined;
    return properties && "reportJson" in properties ? reportDraftReply(turn) : draftReply(turn);
  }
  const q = turn.question.toLowerCase();
  const scenario = SCENARIOS.find((s) => s.matches(q));
  if (!scenario) {
    return say("This is the stub assistant: it answers a few scripted questions so the screens can be tried. Ask about your balance, your tasks, the holidays, how many people there are, or how to do something.");
  }
  return scenario.play(turn);
};
