import { previewEnabled } from "./noddoAssistant";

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
