const init = jest.fn();
jest.mock("@sentry/nextjs", () => ({ init: (...args: unknown[]) => init(...args), captureRequestError: jest.fn() }));

import { register } from "../instrumentation";

/** The server side of Sentry starts on Node with a DSN, in development too (HARDENING_PLAN 7.10). */
describe("instrumentation.register", () => {
  const saved = { ...process.env };
  const env = (over: Record<string, string | undefined>) => {
    Object.assign(process.env, over);
  };

  afterEach(() => {
    process.env = { ...saved };
    init.mockReset();
  });

  it("starts Sentry in a production build with a DSN", async () => {
    env({ NEXT_RUNTIME: "nodejs", NODE_ENV: "production", SENTRY_DSN: "http://k@127.0.0.1:9912/1" });
    await register();
    expect(init).toHaveBeenCalledWith(expect.objectContaining({ dsn: "http://k@127.0.0.1:9912/1", sendDefaultPii: false }));
  });

  it("starts under next dev too when a DSN is set", async () => {
    env({ NEXT_RUNTIME: "nodejs", NODE_ENV: "development", SENTRY_DSN: "http://k@127.0.0.1:9912/1" });
    await register();
    expect(init).toHaveBeenCalled();
  });

  it("does not start on the edge runtime", async () => {
    env({ NEXT_RUNTIME: "edge", NODE_ENV: "production", SENTRY_DSN: "http://k@127.0.0.1:9912/1" });
    await register();
    expect(init).not.toHaveBeenCalled();
  });

  it("does not start without a DSN", async () => {
    env({ NEXT_RUNTIME: "nodejs", NODE_ENV: "production", SENTRY_DSN: "" });
    await register();
    expect(init).not.toHaveBeenCalled();
  });
});
