import { ApiError } from "@/components/clients/exceptions";

jest.mock("sonner", () => ({ toast: { error: jest.fn(), success: jest.fn() } }));
jest.mock("@/lib/errors/errorMessages", () => ({
  fallbackErrorMessage: () => "An error occurred.",
  isFallbackErrorMessage: () => false,
  messageForCode: () => "Server unreachable.",
  messageForError: (error: Error) => error.message,
}));

type ErrorToast = typeof import("@/lib/errors/errorToast");

/** A fresh tab each time: the ids live in the module, in memory only. */
const freshTab = (): ErrorToast => {
  let mod: ErrorToast | undefined;
  jest.isolateModules(() => {
    mod = jest.requireActual<ErrorToast>("@/lib/errors/errorToast");
  });
  return mod as ErrorToast;
};

describe("recentRequestIds", () => {
  beforeEach(() => {
    jest.spyOn(console, "warn").mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("starts empty in a new tab", () => {
    expect(freshTab().recentRequestIds()).toEqual([]);
  });

  it("keeps the last three cards' request ids, newest first", () => {
    const tab = freshTab();
    for (const id of ["r1", "r2", "r3", "r4"]) tab.showActionError({ errorMessage: "Failed.", requestId: id });

    expect(tab.recentRequestIds()).toEqual(["r4", "r3", "r2"]);
  });

  it("takes the id from a caught error too, and a card without one adds nothing", () => {
    const tab = freshTab();
    tab.showError(new ApiError("Boom", { code: "E00000", status: 500, requestId: "req-9" }));
    tab.showActionError({ errorMessage: "Refused." });

    expect(tab.recentRequestIds()).toEqual(["req-9"]);
  });

  it("does not list a card shown twice twice", () => {
    const tab = freshTab();
    for (const id of ["a", "b", "a"]) tab.showActionError({ errorMessage: "Failed.", requestId: id });

    expect(tab.recentRequestIds()).toEqual(["a", "b"]);
  });

  it("hands out a copy, so a caller cannot change what the tab remembers", () => {
    const tab = freshTab();
    tab.showActionError({ errorMessage: "Failed.", requestId: "x" });
    tab.recentRequestIds().push("forged");

    expect(tab.recentRequestIds()).toEqual(["x"]);
  });
});
