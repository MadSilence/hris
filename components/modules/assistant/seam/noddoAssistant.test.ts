import { operationsFor } from "@/api/modules/operations";
import { askLive, limitLiftsAt, NO_TOPIC, previewEnabled, topicOf } from "./noddoAssistant";

describe("the working line", () => {
  it("names every tool's subject, or the tool is listed as having none", () => {
    const tools = operationsFor("panel").map((o) => o.name);
    expect(tools.filter((name) => topicOf(name) === "other").sort()).toEqual([...NO_TOPIC].sort());
  });
});

describe("the assistant's preview", () => {
  const env = process.env;
  afterEach(() => {
    process.env = env;
  });

  const withEnv = (nodeEnv: "development" | "production", flag: string | undefined) => {
    process.env = { ...env, NODE_ENV: nodeEnv, NEXT_PUBLIC_ASSISTANT_PREVIEW: flag };
  };

  it("answers in development with the flag set", () => {
    withEnv("development", "1");
    expect(previewEnabled()).toBe(true);
  });

  it("never answers in production, even with the flag left set", () => {
    withEnv("production", "1");
    expect(previewEnabled()).toBe(false);
  });

  it("stays off without the flag", () => {
    withEnv("development", undefined);
    expect(previewEnabled()).toBe(false);
  });
});

describe("when a limit lifts", () => {
  it("reads the moment the server sent: the next company day, or the next monthly pool", () => {
    expect(limitLiftsAt({ code: "AST00005", params: ["50", "2026-12-10T23:00:00Z"] })).toBe(Date.parse("2026-12-10T23:00:00Z"));
    expect(limitLiftsAt({ code: "AST00006", params: ["2027-01-01T00:00:00Z"] })).toBe(Date.parse("2027-01-01T00:00:00Z"));
    expect(limitLiftsAt({ code: "AST00007", params: ["2027-01-01T00:00:00Z"] })).toBe(Date.parse("2027-01-01T00:00:00Z"));
  });

  it("knows none for the hour, a trial, or a refusal without the moment", () => {
    expect(limitLiftsAt({ code: "AST00004", params: ["20"] })).toBeNull();
    expect(limitLiftsAt({ code: "AST00016" })).toBeNull();
    expect(limitLiftsAt({ code: "AST00005", params: ["50"] })).toBeNull();
  });
});

jest.mock("@/components/clients/apiClient", () => ({ internalApiClient: { fetch: jest.fn() } }));

describe("a drafted agent in the live answer", () => {
  // jsdom has no ReadableStream: a reader that hands over the lines once is all the answer reads.
  const stream = (events: object[]) => {
    let sent = false;
    const chunk = Uint8Array.from(Buffer.from(events.map((e) => JSON.stringify(e)).join("\n") + "\n"));
    return {
      getReader: () => ({
        read: async () => (sent ? { done: true, value: undefined } : ((sent = true), { done: false, value: chunk })),
      }),
    };
  };

  it("is drawn as its card under the product's own sentence", async () => {
    const { internalApiClient } = jest.requireMock("@/components/clients/apiClient") as { internalApiClient: { fetch: jest.Mock } };
    const agent = { name: "Contract end alerts", watches: "Contract ends", tellsWhen: "Two weeks before", tellsIn: ["inbox"] };
    internalApiClient.fetch.mockResolvedValue({
      body: stream([{ type: "text", text: "Sure, I drafted it." }, { type: "draft", kind: "agent", draft: agent }, { type: "done" }]),
    });
    const words = {
      working: () => "",
      done: () => "",
      stopped: () => "",
      unreadable: () => "",
      aboutFiles: () => "",
      agentIntro: "Here’s an agent for that. Check it, then turn it on.",
      flowIntro: "Here’s a draft. Check it in the editor — it turns on only from there.",
      formIntro: "form",
      templateIntro: "template", documentIntro: "template", templateChanged: () => "",
      hubIntro: "Here’s a draft for the hub.",
      policyIntro: "Here’s a draft policy.", roleIntro: "A draft role.",
    };
    const events = [];
    for await (const event of askLive(
      { text: "tell me when a contract ends", files: [], context: null, history: [], signal: new AbortController().signal, conversationId: null },
      words,
    )) events.push(event);
    const answer = events.find((e) => e.type === "answer");
    expect(answer).toEqual({
      type: "answer",
      blocks: [
        { kind: "text", text: words.agentIntro },
        expect.objectContaining({ kind: "agent", state: "draft", version: 1, agent }),
      ],
    });
  });

  it("draws a drafted flow as its draft card, carrying the chat the editor goes on with", async () => {
    const { internalApiClient } = jest.requireMock("@/components/clients/apiClient") as { internalApiClient: { fetch: jest.Mock } };
    const definition = { trigger: null, conditions: { filters: [], excludeUserIds: [] }, steps: [] };
    internalApiClient.fetch.mockResolvedValue({
      body: stream([
        { type: "conversation", id: "conv-1" },
        { type: "text", text: "Done." },
        { type: "draft", kind: "flowDraft", draft: { name: "Welcome new joiners", definition } },
        { type: "done" },
      ]),
    });
    const words = {
      working: () => "",
      done: () => "",
      stopped: () => "",
      unreadable: () => "",
      aboutFiles: () => "",
      agentIntro: "agent",
      flowIntro: "Here’s a draft. Check it in the editor — it turns on only from there.",
      formIntro: "form",
      templateIntro: "template", documentIntro: "template", templateChanged: () => "",
      hubIntro: "Here’s a draft for the hub.",
      policyIntro: "Here’s a draft policy.", roleIntro: "A draft role.",
    };
    const events = [];
    for await (const event of askLive(
      { text: "make a flow", files: [], context: null, history: [], signal: new AbortController().signal, conversationId: null },
      words,
    )) events.push(event);
    expect(events.find((e) => e.type === "answer")).toEqual({
      type: "answer",
      blocks: [
        { kind: "text", text: words.flowIntro },
        expect.objectContaining({ kind: "flowDraft", name: "Welcome new joiners", state: "draft", conversationId: "conv-1" }),
      ],
    });
  });

  it("draws a drafted form as its card under the product's own sentence, whatever the model wrote", async () => {
    const { internalApiClient } = jest.requireMock("@/components/clients/apiClient") as { internalApiClient: { fetch: jest.Mock } };
    const form = {
      name: "Welcome survey",
      description: null,
      category: "ONBOARDING",
      questions: [{ id: "q1", type: "SHORT_TEXT", label: "What name do you go by?", required: true }],
    };
    internalApiClient.fetch.mockResolvedValue({
      body: stream([{ type: "text", text: "I made it." }, { type: "draft", kind: "formDraft", draft: form }, { type: "done" }]),
    });
    const words = {
      working: () => "",
      done: () => "",
      stopped: () => "",
      unreadable: () => "",
      aboutFiles: () => "",
      agentIntro: "agent",
      flowIntro: "flow",
      formIntro: "Here’s a draft form. Check it in the editor — it’s saved only from there.",
      templateIntro: "template", documentIntro: "template", templateChanged: () => "",
      hubIntro: "Here’s a draft for the hub.",
      policyIntro: "Here’s a draft policy.", roleIntro: "A draft role.",
    };
    const events = [];
    for await (const event of askLive(
      { text: "make a welcome survey", files: [], context: null, history: [], signal: new AbortController().signal, conversationId: null },
      words,
    )) events.push(event);
    expect(events.find((e) => e.type === "answer")).toEqual({
      type: "answer",
      blocks: [
        { kind: "text", text: words.formIntro },
        { kind: "formDraft", id: expect.any(String), state: "draft", form },
      ],
    });
  });

  it("draws a drafted template as its card under the product's own sentence", async () => {
    const { internalApiClient } = jest.requireMock("@/components/clients/apiClient") as { internalApiClient: { fetch: jest.Mock } };
    const template = {
      type: "ONBOARDING",
      name: "Onboarding · Engineering",
      description: null,
      tasks: [{ title: "Order a laptop", day: -5, who: "OTHER", team: "IT", kind: "TODO", description: null }],
    };
    internalApiClient.fetch.mockResolvedValue({
      body: stream([{ type: "text", text: "I made it." }, { type: "draft", kind: "templateDraft", draft: template }, { type: "done" }]),
    });
    const words = {
      working: () => "",
      done: () => "",
      stopped: () => "",
      unreadable: () => "",
      aboutFiles: () => "",
      agentIntro: "agent",
      flowIntro: "flow",
      formIntro: "form",
      templateIntro: "Here’s a draft template.", documentIntro: "Here’s a draft template.", templateChanged: () => "",
      hubIntro: "Here’s a draft for the hub.",
      policyIntro: "Here’s a draft policy.", roleIntro: "A draft role.",
    };
    const events = [];
    for await (const event of askLive(
      { text: "make an onboarding template", files: [], context: null, history: [], signal: new AbortController().signal, conversationId: null },
      words,
    )) events.push(event);
    expect(events.find((e) => e.type === "answer")).toEqual({
      type: "answer",
      blocks: [
        { kind: "text", text: words.templateIntro },
        { kind: "templateDraft", id: expect.any(String), state: "draft", template },
      ],
    });
  });

  it.each([
    ["hubDraft", { type: "draft", kind: "hubDraft", draft: { kind: "POST", title: "Party", blocks: [] } }, "hubIntro"],
    ["policyDraft", { type: "draft", kind: "policyDraft", draft: { policy: { name: "Annual leave" }, categoryId: "c", law: [] } }, "policyIntro"],
  ] as const)("a %s is introduced in the product's own sentence, whatever the model wrote", async (kind, event, intro) => {
    const { internalApiClient } = jest.requireMock("@/components/clients/apiClient") as { internalApiClient: { fetch: jest.Mock } };
    internalApiClient.fetch.mockResolvedValue({ body: stream([{ type: "text", text: "It is published." }, event, { type: "done" }]) });
    const none = () => "";
    const words = {
      working: none, done: none, stopped: none, unreadable: none, aboutFiles: none,
      agentIntro: "", flowIntro: "", formIntro: "", templateIntro: "", documentIntro: "", templateChanged: () => "", hubIntro: "A draft for the hub.", policyIntro: "A draft policy.", roleIntro: "A draft role.",
    };
    const events = [];
    for await (const one of askLive(
      { text: "draft it", files: [], context: null, history: [], signal: new AbortController().signal, conversationId: null },
      words,
    )) events.push(one);
    expect(events.find((e) => e.type === "answer")).toMatchObject({
      blocks: [{ kind: "text", text: words[intro] }, { kind, state: "draft" }],
    });
  });

  const NONE = () => "";
  const WORDS = {
    working: NONE, done: NONE, stopped: NONE, unreadable: NONE, aboutFiles: NONE, templateChanged: NONE,
    agentIntro: "", flowIntro: "", formIntro: "", templateIntro: "", documentIntro: "", hubIntro: "", policyIntro: "", roleIntro: "",
  };
  const ask = async (body: unknown, signal = new AbortController().signal) => {
    const { internalApiClient } = jest.requireMock("@/components/clients/apiClient") as { internalApiClient: { fetch: jest.Mock } };
    internalApiClient.fetch.mockResolvedValue({ body });
    const input = { text: "who is out", files: [], context: null, history: [], signal, conversationId: null };
    let blocks: unknown;
    for await (const event of askLive(input, WORDS)) if (event.type === "answer") blocks = event.blocks;
    return blocks;
  };
  /** Lines, then what the connection does instead of ending. */
  const breaking = (events: object[], error: Error) => {
    const whole = stream(events).getReader();
    return {
      getReader: () => ({
        read: async () => {
          const next = await whole.read();
          if (next.done) throw error;
          return next;
        },
      }),
    };
  };
  const part = { type: "text", text: "Ann is out." };

  it.each([
    ["the server says it failed", () => stream([part, { type: "failed" }])],
    ["the connection breaks", () => breaking([part], new TypeError("network error"))],
    ["the connection ends without the last line", () => stream([part])],
  ])("half an answer is said to be half when %s", async (_, body) => {
    jest.spyOn(console, "error").mockImplementation(() => undefined);
    expect(await ask(body())).toEqual([{ kind: "text", text: "Ann is out." }, { kind: "unfinished", why: "failed" }]);
  });

  it("is an error, not half an answer, when nothing had come", async () => {
    expect(await ask(stream([{ type: "failed" }]))).toEqual([{ kind: "error" }]);
  });

  it("keeps what had come when the person stops it, and says it was stopped", async () => {
    const controller = new AbortController();
    controller.abort();
    const body = breaking([part], new DOMException("Stopped", "AbortError"));
    expect(await ask(body, controller.signal)).toEqual([{ kind: "text", text: "Ann is out." }, { kind: "unfinished", why: "stopped" }]);
  });
});
