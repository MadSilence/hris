import { limitLiftsAt, previewEnabled } from "./noddoAssistant";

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
