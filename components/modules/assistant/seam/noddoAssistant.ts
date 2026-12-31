import { errorCodes } from "@/lib/errors/codes";
import { internalApiClient } from "@/components/clients/apiClient";
import { ApiError } from "@/components/clients/exceptions";
import { messageForCode } from "@/lib/errors/errorMessages";
import type { TemplateEditEvent } from "@/api/modules/operations/propose/draftDocumentTemplate";
import type { AgentDraft, AnswerBlock, DocumentDraft, FormDraft, HubDraft, PolicyDraft, RoleDraft, TemplateDraft, AttachedFile, ChangeVerb, ChatContext, ChatMessage } from "../model/types";
import type { DataBlock } from "../model/blocks";
import type { ProposalChange, ProposalEdit, ProposalNote } from "@/api/modules/proposals/dto";
import type { AutomationDefinition } from "@/models/automations";
import { asWords } from "@/models/proposals/proposalWords";

/**
 * The one place an answer comes from: the web server's loop, which asks the model as the person and streams the
 * answer back a JSON line at a time. In development the preview can play the drawn states instead, so the screens
 * can be walked without a model; a production build never does, whatever the environment says.
 */
export type AskInput = {
  text: string;
  files: AttachedFile[];
  context: ChatContext | null;
  history: ChatMessage[];
  signal: AbortSignal;
  /** The server's conversation this chat continues; null for a new one. */
  conversationId: string | null;
};

export type TurnEvent =
  | { type: "working"; line: string; done: string }
  | { type: "answer"; blocks: AnswerBlock[] }
  /** Changes for the editor that has this template open. */
  | { type: "templateEdit"; edit: TemplateEditEvent }
  | { type: "conversation"; id: string };

/** Why the server stopped an answer early. */
export type StopWhy = "refusal" | "cutOff" | "repeated" | "rounds" | "turnSpent" | "signedOut" | "unavailable";

/** What a working line may say about a tool: its family, never its raw name. */
export type WorkingTopic = "people" | "timeOff" | "tasks" | "holidays" | "reports" | "help" | "automations" | "other";

/** The words the live answer is framed in, from the catalogue. */
export type LiveWords = {
  working: (topic: WorkingTopic) => string;
  /** The same step once it is done: "Checked time off". */
  done: (topic: WorkingTopic) => string;
  stopped: (why: StopWhy) => string;
  /** A file noddo could not read, said in one calm line. */
  unreadable: (name: string, why: NonNullable<AttachedFile["unreadable"]>) => string;
  /** The question sent when the person attached a file and wrote nothing. */
  aboutFiles: (names: string) => string;
  /** What the answer says over a drafted agent, whatever the model wrote. */
  agentIntro: string;
  /** The same over a drafted flow. */
  flowIntro: string;
  /** The same over a drafted form. */
  formIntro: string;
  /** The same over a drafted Lifecycle template. */
  templateIntro: string;
  /** The same over a drafted document template. */
  documentIntro: string;
  /** What the answer says over changes marked in the open template. */
  templateChanged: (count: number) => string;
  /** The same over a drafted hub post or handbook page. */
  hubIntro: string;
  /** The same over a drafted leave policy. */
  policyIntro: string;
  roleIntro: string;
};

const TOPICS: Record<string, WorkingTopic> = {
  list_people_fields: "people",
  search_people: "people",
  get_person: "people",
  get_person_duties: "people",
  list_org_units: "people",
  get_scheduled_changes: "people",
  list_scheduled_changes: "people",
  list_person_documents: "people",
  list_expiring_documents: "people",
  list_person_reviews: "people",
  get_review_cycle_status: "people",
  get_time_off_balances: "timeOff",
  list_time_off_requests: "timeOff",
  list_whos_out: "timeOff",
  get_team_staffing: "timeOff",
  list_requests_awaiting_me: "timeOff",
  check_time_off: "timeOff",
  get_attendance: "timeOff",
  list_missing_hours: "timeOff",
  list_time_off_policies: "timeOff",
  list_my_tasks: "tasks",
  list_waiting_on_me: "tasks",
  get_onboarding_status: "tasks",
  propose_task_change: "tasks",
  propose_process_start: "tasks",
  list_documents_out_for_signature: "people",
  list_public_holidays: "holidays",
  propose_holiday_calendars: "holidays",
  list_report_fields: "reports",
  run_report: "reports",
  explain_change: "reports",
  search_help: "help",
  read_help_article: "help",
  get_automation_catalog: "automations",
  list_automation_runs: "automations",
};

export const topicOf = (tool: string): WorkingTopic =>
  TOPICS[tool] ?? (tool.includes("automation") ? "automations" : tool.includes("time_off") ? "timeOff" : "other");

type ServerEvent =
  | { type: "conversation"; id: string }
  | { type: "working"; tool: string }
  | { type: "text"; text: string }
  | { type: "blocks"; blocks: DataBlock[] }
  | { type: "partial"; text: string }
  | { type: "proposal"; proposal: ProposalEventIn }
  | { type: "agent"; agent: AgentDraft }
  | { type: "formDraft"; form: FormDraft }
  | { type: "templateDraft"; template: TemplateDraft }
  | { type: "documentDraft"; document: DocumentDraft }
  | { type: "templateEdit"; edit: TemplateEditEvent }
  | { type: "hubDraft"; hub: HubDraft }
  | { type: "policyDraft"; policy: PolicyDraft }
  | { type: "roleDraft"; role: RoleDraft }
  | { type: "stopped"; reason: StopWhy }
  | { type: "refused"; code: string; params?: string[] }
  | { type: "failed"; requestId?: string }
  | { type: "done" };

const verbOf = (tool: string, decision?: "APPROVE" | "REJECT"): ChangeVerb =>
  tool === "propose_time_off_request"
    ? "send"
    : tool === "propose_time_off_decision"
      ? decision === "REJECT"
        ? "decline"
        : "approve"
      : tool === "propose_report"
        ? "save"
        : "apply";

export type ProposalEventIn = {
  id: string;
  tool: string;
  summary: unknown;
  decision?: "APPROVE" | "REJECT";
  edit?: ProposalEdit;
  flow?: { name: string; definition: AutomationDefinition };
};

type ChangeIn = { name?: unknown; from?: unknown; to?: unknown } & Pick<ProposalChange, "person" | "country" | "face">;

/** A proposal's card: the rows a propose tool described, drawn as a change to apply. */
export const proposalBlock = (p: ProposalEventIn): Extract<AnswerBlock, { kind: "change" }> => {
  const s = (p.summary ?? {}) as { title?: unknown; changes?: ChangeIn[]; from?: unknown; warnings?: unknown; notes?: unknown; done?: unknown };
  return {
    kind: "change",
    id: p.id,
    proposalId: p.id,
    state: "draft",
    from: asWords(s.from) ?? "",
    changes: (Array.isArray(s.changes) ? s.changes : []).map((c) => ({
      name: asWords(c.name) ?? "",
      from: asWords(c.from) ?? "",
      to: asWords(c.to) ?? "",
      ...(c.person ? { person: c.person } : {}),
      ...(c.country ? { country: c.country } : {}),
      ...(c.face ? { face: c.face } : {}),
    })),
    title: asWords(s.title),
    warnings: Array.isArray(s.warnings) ? s.warnings.flatMap((w) => asWords(w) ?? []) : [],
    ...(Array.isArray(s.notes) && s.notes.length > 0 ? { notes: s.notes as ProposalNote[] } : {}),
    ...(asWords(s.done) ? { done: asWords(s.done) } : {}),
    verb: verbOf(p.tool, p.decision),
    ...(p.edit ? { edit: p.edit } : {}),
  };
};

/** A report card opens its editor on the chat it was drafted in. */
const withConversation = (block: Extract<AnswerBlock, { kind: "change" }>, conversationId: string | null | undefined) =>
  block.edit?.kind === "report" ? { ...block, edit: { ...block.edit, conversationId: conversationId ?? null } } : block;

/** The refusals that mean "no assistant here" rather than "not this question". */
const NOT_HERE = new Set<string>([errorCodes.assistant.UNAVAILABLE]);

/** The refusals that are a limit with a day it lifts: said as when the person can ask again. */
export const LIMIT_CODES = new Set<string>([errorCodes.assistant.HOURLY_LIMIT, errorCodes.assistant.DAILY_LIMIT, errorCodes.assistant.PERSONAL_LIMIT, errorCodes.assistant.BUDGET_SPENT, errorCodes.assistant.TRIAL_PERSONAL_LIMIT, errorCodes.assistant.TRIAL_BUDGET_SPENT]);

/** A limit reached: the refusal's code and its values, as the note above the field says them. */
export type LimitReached = { code: string; params?: string[] };

/**
 * When a limit lifts, as the server said it: the start of the company's next day, or of the next monthly pool. The
 * hourly window and a trial's pool carry none.
 */
export const limitLiftsAt = ({ code, params }: LimitReached): number | null => {
  const at = code === errorCodes.assistant.DAILY_LIMIT ? params?.[1] : code === errorCodes.assistant.PERSONAL_LIMIT || code === errorCodes.assistant.BUDGET_SPENT ? params?.[0] : undefined;
  const ms = at ? Date.parse(at) : NaN;
  return Number.isFinite(ms) ? ms : null;
};

const refusalBlock = (code: string, params?: string[]): AnswerBlock =>
  NOT_HERE.has(code)
    ? { kind: "notConnected" }
    : LIMIT_CODES.has(code)
      ? { kind: "limit", code, params }
      : { kind: "cannotDo", text: messageForCode(code, undefined, params) };

/** Reads the server's lines as they come; a line split across chunks waits for its end. */
async function* lines(body: ReadableStream<Uint8Array>): AsyncGenerator<ServerEvent> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });
    let cut = buffer.indexOf("\n");
    while (cut >= 0) {
      const line = buffer.slice(0, cut).trim();
      buffer = buffer.slice(cut + 1);
      if (line) yield JSON.parse(line) as ServerEvent;
      cut = buffer.indexOf("\n");
    }
  }
  if (buffer.trim()) yield JSON.parse(buffer) as ServerEvent;
}

const askedOn = (context: ChatContext | null) =>
  context === null
    ? null
    : context.kind === "page"
      ? { kind: "page" as const, page: context.page, count: context.count ?? null }
      : context.kind === "selection"
        ? { kind: "selection" as const, page: context.origin, count: context.count, noun: context.noun, ids: context.ids?.slice(0, 50) }
        : { kind: "named" as const, page: context.origin, name: context.name, templateId: context.templateId };

/**
 * The live answer. Text arrives in pieces and is shown whole at the end, with the cards the assistant prepared and,
 * when the server stopped early, the reason in a line of its own.
 */
export async function* askLive(input: AskInput, words: LiveWords): AsyncGenerator<TurnEvent> {
  const readable = input.files.filter((f) => !f.unreadable && f.text);
  const unread: AnswerBlock[] = input.files
    .filter((f) => f.unreadable || !f.text)
    .map((f) => ({ kind: "cannotDo", text: words.unreadable(f.name, f.unreadable ?? "type") }));
  const question = input.text.trim() || words.aboutFiles(input.files.map((f) => f.name).join(", "));
  let response: Response;
  try {
    response = await internalApiClient.fetch("/assistant/chat", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        conversationId: input.conversationId,
        question,
        askedOn: askedOn(input.context),
        files: readable.map((f) => ({ name: f.name, text: f.text })),
      }),
      signal: input.signal,
    });
  } catch (error) {
    if (error instanceof ApiError && error.code?.startsWith("AST")) {
      yield { type: "answer", blocks: [refusalBlock(error.code, error.params)] };
      return;
    }
    throw error;
  }
  if (!response.body) throw new Error("The answer had no body");
  let text = "";
  const data: AnswerBlock[] = [];
  const cards: AnswerBlock[] = [];
  const partial: AnswerBlock[] = [];
  const notes: AnswerBlock[] = [];
  let changed = 0;
  let failed = false;
  let conversation = input.conversationId;
  for await (const event of lines(response.body)) {
    switch (event.type) {
      case "conversation":
        conversation = event.id;
        yield { type: "conversation", id: event.id };
        break;
      case "working": {
        const topic = topicOf(event.tool);
        yield { type: "working", line: words.working(topic), done: words.done(topic) };
        break;
      }
      case "text":
        // Each final piece of words is a paragraph of its own.
        text = text ? `${text}\n\n${event.text}` : event.text;
        break;
      case "blocks":
        data.push(...event.blocks.map((block) => ({ kind: "data" as const, block })));
        break;
      case "partial":
        partial.push({ kind: "partial", text: event.text });
        break;
      case "proposal":
        cards.push(
          event.proposal.flow
            ? {
                kind: "flowDraft",
                id: id(),
                proposalId: event.proposal.id,
                name: event.proposal.flow.name,
                definition: event.proposal.flow.definition,
                state: "draft",
                conversationId: conversation,
              }
            : withConversation(proposalBlock(event.proposal), conversation),
        );
        break;
      case "agent":
        cards.push({ kind: "agent", id: id(), version: 1, state: "draft", agent: event.agent });
        break;
      case "formDraft":
        cards.push({ kind: "formDraft", id: id(), state: "draft", form: event.form });
        break;
      case "templateDraft":
        cards.push({ kind: "templateDraft", id: id(), state: "draft", template: event.template });
        break;
      case "documentDraft":
        cards.push({ kind: "documentDraft", id: id(), state: "draft", draft: event.document });
        break;
      case "templateEdit":
        changed += event.edit.changes.length;
        yield { type: "templateEdit", edit: event.edit };
        break;
      case "hubDraft":
        cards.push({ kind: "hubDraft", id: id(), state: "draft", draft: event.hub });
        break;
      case "policyDraft":
        cards.push({ kind: "policyDraft", id: id(), state: "draft", draft: event.policy });
        break;
      case "roleDraft":
        cards.push({ kind: "roleDraft", id: id(), state: "draft", draft: event.role });
        break;
      case "stopped":
        notes.push({ kind: "cannotDo", text: words.stopped(event.reason) });
        break;
      case "refused":
        notes.push(refusalBlock(event.code, event.params));
        break;
      case "failed":
        failed = true;
        break;
      case "done":
        break;
    }
  }
  // A drafted agent, flow, form, template, hub text, policy or role is introduced in the product's own sentence: the card under it says the rest.
  const said = cards.some((c) => c.kind === "agent")
    ? words.agentIntro
    : cards.some((c) => c.kind === "flowDraft")
      ? words.flowIntro
      : cards.some((c) => c.kind === "formDraft")
        ? words.formIntro
        : cards.some((c) => c.kind === "templateDraft")
          ? words.templateIntro
          : cards.some((c) => c.kind === "hubDraft")
            ? words.hubIntro
            : cards.some((c) => c.kind === "policyDraft")
              ? words.policyIntro
              : cards.some((c) => c.kind === "roleDraft")
                ? words.roleIntro
                : cards.some((c) => c.kind === "documentDraft")
                  ? words.documentIntro
                  : changed > 0
                    ? words.templateChanged(changed)
                    : text.trim();
  const blocks: AnswerBlock[] = [
    ...unread,
    ...(said ? [{ kind: "text" as const, text: said }] : []),
    ...data,
    ...cards,
    ...partial,
    ...notes,
  ];
  yield { type: "answer", blocks: failed && blocks.length === 0 ? [{ kind: "error" }] : blocks.length > 0 ? blocks : [{ kind: "error" }] };
}

/** The words a preview answer is made of — sample data, read from the catalogue so nothing is typed into code. */
export type PreviewWords = {
  working: string;
  outAnswer: string;
  people: { name: string; what: string; dot: string; when: string }[];
  openInCalendar: string;
  draftIntro: string;
  draftTo: string;
  draftText: string;
  noAccess: string;
  cannotDo: string;
  cannotDoLink: string;
  agentIntro: string;
  agent: { name: string; watches: string; tellsWhen: string };
  agentChangedIntro: string;
  agentChangedWatches: string;
  changeIntro: string;
  testRunIntro: string;
  testRun: string;
  plain: string;
};

export const previewEnabled = () =>
  process.env.NODE_ENV !== "production" && process.env.NEXT_PUBLIC_ASSISTANT_PREVIEW === "1";

const wait = (ms: number, signal: AbortSignal) =>
  new Promise<void>((resolve, reject) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener("abort", () => {
      clearTimeout(timer);
      reject(new DOMException("Stopped", "AbortError"));
    });
  });

const id = () => Math.random().toString(36).slice(2);

/** Picks a drawn state by a word in the question — a stand-in for a model, for walking the screens only. */
const previewAnswer = (input: AskInput, words: PreviewWords): AnswerBlock[] => {
  const q = input.text.toLowerCase();
  const lastAgent = [...input.history]
    .reverse()
    .flatMap((m) => (m.role === "noddo" ? m.blocks : []))
    .find((b): b is Extract<AnswerBlock, { kind: "agent" }> => b.kind === "agent");
  if (q.includes("fail")) return [{ kind: "error" }];
  if (q.includes("salary") || q.includes("pay")) return [{ kind: "noAccess", text: words.noAccess }];
  if (q.includes("delete")) return [{ kind: "cannotDo", text: words.cannotDo, link: { label: words.cannotDoLink, href: "/organization/people" } }];
  if (lastAgent && q.includes("test run")) {
    return [
      { kind: "text", text: words.testRunIntro },
      { kind: "testRun", agentName: lastAgent.agent.name, text: words.testRun, people: words.people },
    ];
  }
  if (lastAgent && lastAgent.state === "draft") {
    return [
      { kind: "text", text: words.agentChangedIntro },
      {
        kind: "agent",
        id: id(),
        version: lastAgent.version + 1,
        state: "draft",
        agent: { ...lastAgent.agent, watches: words.agentChangedWatches, tellsIn: ["inbox", "email"] },
        changed: ["watches", "tellsIn"],
      },
    ];
  }
  if (q.includes("tell me when") || q.includes("agent") || q.includes("half")) {
    return [
      { kind: "text", text: words.agentIntro },
      { kind: "agent", id: id(), version: 1, state: "draft", agent: { ...words.agent, tellsIn: ["inbox"] } },
    ];
  }
  if (input.context?.kind === "selection") {
    return [
      { kind: "text", text: words.changeIntro },
      { kind: "change", id: id(), from: "", state: "draft", changes: words.people.map((p) => ({ name: p.name, from: p.what, to: "—" })) },
    ];
  }
  if (q.includes("manager") || q.includes("message") || q.includes("ask ")) {
    return [
      { kind: "text", text: words.draftIntro },
      { kind: "draft", id: id(), to: words.draftTo, channel: "inbox", text: words.draftText, state: "draft" },
    ];
  }
  if (q.includes("out") || q.includes("off")) {
    return [
      { kind: "text", text: words.outAnswer },
      { kind: "people", people: words.people },
      { kind: "link", label: words.openInCalendar, href: "/calendar" },
    ];
  }
  return [{ kind: "text", text: words.plain }];
};

export async function* askNoddo(input: AskInput, preview: PreviewWords | null, live: LiveWords): AsyncGenerator<TurnEvent> {
  if (!preview || !previewEnabled()) {
    yield* askLive(input, live);
    return;
  }
  yield { type: "working", line: preview.working, done: preview.working };
  await wait(1200, input.signal);
  yield { type: "answer", blocks: previewAnswer(input, preview) };
}
