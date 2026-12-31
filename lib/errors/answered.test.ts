import { ActionStatus } from "@/components/models/ActionStatus";
import type { ActionResult } from "./withActionError";
import { errorCodes } from "./codes";
import { answered, isNotReached } from "./answered";

describe("answered", () => {
  it("hands on what the server said, a refusal included", async () => {
    const refusal = { status: ActionStatus.ERROR, errorMessage: "The cycle is closed", code: "X1" };
    await expect(answered(Promise.resolve(refusal))).resolves.toBe(refusal);
  });

  it.each(["Failed to fetch", "NetworkError when attempting to fetch resource.", "Load failed"])(
    "answers as an unreachable server does when the request never got there (%s)",
    async (words) => {
      const answer = await answered(Promise.reject(new TypeError(words)));
      expect(answer).toMatchObject({
        status: ActionStatus.ERROR,
        code: errorCodes.web.BACKEND_UNAVAILABLE,
        errorMessage: "We couldn’t reach the server. Try again in a moment.",
        unexpected: true,
      });
      expect(isNotReached(answer)).toBe(true);
    },
  );

  it("never repeats the framework's own words, nor calls every failure a lost connection", async () => {
    const answer = await answered<ActionResult<void>>(Promise.reject(new Error("An unexpected response was received from the server.")));
    expect(answer.errorMessage).not.toMatch(/unexpected response/);
    expect(isNotReached(answer)).toBe(false);
  });

  it("lets a session that ended through: it is what takes the page to the login", async () => {
    const redirect = Object.assign(new Error("NEXT_REDIRECT"), { digest: "NEXT_REDIRECT;replace;/login;307;" });
    await expect(answered(Promise.reject(redirect))).rejects.toBe(redirect);
  });
});
