import type { AnswerBlock, AttachedFile, ChatContext, ChatMessage } from "../model/types";

/**
 * The one place an answer comes from. The assistant's loop is not connected yet, so every question is answered by
 * "not connected" — calmly, the question kept. In development the preview plays the drawn states instead, so the
 * screens can be walked before a model exists; a production build never does, whatever the environment says.
 */
export type AskInput = {
  text: string;
  files: AttachedFile[];
  context: ChatContext | null;
  history: ChatMessage[];
  signal: AbortSignal;
};

export type TurnEvent = { type: "working"; line: string } | { type: "answer"; blocks: AnswerBlock[] };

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

export async function* askNoddo(input: AskInput, preview: PreviewWords | null): AsyncGenerator<TurnEvent> {
  if (!preview || !previewEnabled()) {
    await wait(400, input.signal);
    yield { type: "answer", blocks: [{ kind: "notConnected" }] };
    return;
  }
  yield { type: "working", line: preview.working };
  await wait(1200, input.signal);
  yield { type: "answer", blocks: previewAnswer(input, preview) };
}
