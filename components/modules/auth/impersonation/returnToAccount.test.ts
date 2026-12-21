import { beginReturnToAccount, nextAfterRefusal } from "./returnToAccount";

jest.mock("@/lib/navigation/backTrail", () => ({
  earlierScreens: () => ["/settings/roles", "/organization/people", "/settings/roles", "/calendar"],
}));

describe("back to my account", () => {
  beforeEach(() => window.sessionStorage.clear());

  it("steps back through the earlier screens, nearest first, each once, then Home", () => {
    beginReturnToAccount("/calendar", 0);

    expect(nextAfterRefusal(1)).toBe("/settings/roles");
    expect(nextAfterRefusal(2)).toBe("/organization/people");
    expect(nextAfterRefusal(3)).toBe("/dashboard");
    // The walk is over: a later refusal shows its own page.
    expect(nextAfterRefusal(4)).toBeNull();
  });

  it("leaves an ordinary refusal alone once the walk has gone quiet", () => {
    beginReturnToAccount("/calendar", 0);
    expect(nextAfterRefusal(60_000)).toBeNull();
  });

  it("does nothing outside a walk", () => {
    expect(nextAfterRefusal()).toBeNull();
  });
});
