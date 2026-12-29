import { ApiError } from "@/components/clients/exceptions";
import { ActionError } from "@/lib/errors/ActionError";
import { messagesFor } from "@/i18n/messages";

const mockCard = jest.fn();
jest.mock("sonner", () => ({ toast: { error: (...args: unknown[]) => mockCard(...args), success: jest.fn() } }));

const lastCard = () => mockCard.mock.calls.at(-1)?.[1] as { duration?: number } | undefined;

type ErrorToast = typeof import("@/lib/errors/errorToast");

/** A fresh tab each time: the ids live in the module, in memory only. */
const freshTab = (): ErrorToast => {
  let mod: ErrorToast | undefined;
  jest.isolateModules(() => {
    // A fresh module registry has a fresh catalogue holder too, which the page fills before anything is shown.
    jest.requireActual<typeof import("@/i18n/catalogue")>("@/i18n/catalogue").setBrowserCatalogue(messagesFor("en"));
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

describe("how long a card stays", () => {
  const duration = (show: (tab: ErrorToast) => void): number | undefined => {
    show(freshTab());
    return lastCard()?.duration;
  };

  beforeEach(() => {
    jest.spyOn(console, "warn").mockImplementation(() => undefined);
  });
  afterEach(() => jest.restoreAllMocks());

  it("until closed for a failure nobody meant, whatever its sentence", () => {
    expect(duration((tab) => tab.showActionError({ errorMessage: "The report could not be made.", code: "E00000" }))).toBe(Infinity);
    expect(duration((tab) => tab.showActionError({ errorMessage: "We could not reach it.", code: "E00503" }))).toBe(Infinity);
    expect(duration((tab) => tab.showError(Object.assign(new Error("It broke."), { status: 502 })))).toBe(Infinity);
    expect(duration((tab) => tab.showError(new TypeError("x is not a function")))).toBe(Infinity);
  });

  it("until closed when the action says so, though its code has a sentence of its own", () => {
    const broke = { errorMessage: "The file could not be stored.", code: "D00004", unexpected: true as const };
    expect(duration((tab) => tab.showActionError(broke))).toBe(Infinity);
    expect(duration((tab) => tab.showError(new ActionError(broke)))).toBe(Infinity);
  });

  it("the usual time for a refusal", () => {
    expect(duration((tab) => tab.showActionError({ errorMessage: "That name is taken.", code: "D00026" }))).toBeUndefined();
  });
});
