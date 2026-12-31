import {
  ERROR_MESSAGES,
  fallbackErrorMessage,
  SERVER_TEXT_CODES,
  messageForCode,
  messageForError,
} from "@/lib/errors/errorMessages";
import { setBrowserCatalogue } from "@/i18n/catalogue";
import { messagesFor } from "@/i18n/messages";
import { BackendUnavailableError, ConflictError } from "@/components/clients/exceptions";

describe("messageForCode", () => {
  it("prefers the dictionary over whatever the server wrote", () => {
    expect(messageForCode("D00024", "Category exists")).toBe(
      "A category with this name already exists.",
    );
  });

  /** Empty on purpose: every code has its own entry. The mechanism stays tested for the next code that needs it. */
  it("has nothing left on the server's own wording", () => {
    expect(SERVER_TEXT_CODES.size).toBe(0);
  });

  it("fills the values the backend sent into our own sentence", () => {
    expect(messageForCode("AV0001", "Unknown attribute: hireDate", ["Hire date"])).toBe(
      "That field no longer exists (Hire date). Refresh the page.",
    );
  });

  it("fills more than one, in order", () => {
    expect(messageForCode("AV0010", "x must be at most 5 characters", ["Badge", "800"])).toBe(
      "Badge must be at most 800 characters.",
    );
  });

  /** A placeholder with no value stays visible: the text reads as unfinished rather than badly written. */
  it("leaves a placeholder alone when its value is missing", () => {
    expect(messageForCode("AV0010", "x must be at most 3 characters", ["Badge"])).toBe("Badge must be at most {1} characters.");
  });

  it("falls back for a code the dictionary does not know", () => {
    expect(messageForCode("D99999", "Some technical wording")).toBe(fallbackErrorMessage());
  });

  it("falls back when there is no code at all", () => {
    expect(messageForCode(undefined, "Some technical wording")).toBe(fallbackErrorMessage());
  });

  it("never leaks the backend's technical wording for an unknown code", () => {
    expect(messageForCode("NOPE", "NullPointerException at line 42")).not.toContain("NullPointer");
  });
});

describe("counts in an error", () => {
  it("agree with their number", () => {
    expect(messageForCode("AV0015", undefined, ["Skills", "1"], "en")).toContain("at least 1 option for");
    expect(messageForCode("AV0015", undefined, ["Skills", "3"], "en")).toContain("at least 3 options for");
  });

  it("agree in the page's own catalogue too", () => {
    setBrowserCatalogue(messagesFor("en-XA"));
    const one = messageForCode("AV0015", undefined, ["Skills", "1"], "en-XA");
    const three = messageForCode("AV0015", undefined, ["Skills", "3"], "en-XA");
    setBrowserCatalogue(messagesFor("en"));
    expect(one).toMatch(/^\[.*\b1 \S+ .*~\]$/);
    expect(three).toMatch(/^\[.*\b3 \S+ .*~\]$/);
    expect(three.replace("3", "1")).not.toBe(one);
  });

  it("leave a parameter outside a plural unformatted", () => {
    expect(messageForCode("AT00007", undefined, ["2026", "1"], "en")).toContain("“2026” is used by 1 person");
  });
});

describe("a choice in an error", () => {
  it("words the kind of review the backend names by its constant", () => {
    expect(messageForCode("RV00051", undefined, ["PEER"], "en")).toBe("Give the peer review a due date.");
  });

  it("words what a report has too many of", () => {
    expect(messageForCode("RP00010", undefined, ["50000", "PEOPLE"], "en")).toBe(
      "The report is too large: more than 50000 people. Narrow the people or the dates.",
    );
    expect(messageForCode("RP00010", undefined, ["900", "GROUPS"], "en")).toContain("too large: 900 groups.");
  });
});

describe("dates and decimals in an error", () => {
  it("say the short period and the shortfall in one plain line", () => {
    expect(messageForCode("TORQ00047", undefined, ["year", "2027", "15"], "en")).toBe(
      "Not enough days in 2027 — this request is 15 days short.",
    );
  });

  it("name a period that is not a year by its first day, and keep a half", () => {
    const text = messageForCode("TORQ00047", undefined, ["date", "2027-03-01", "2.5"], "en");
    expect(text).toBe("Not enough days in the period from 1 Mar 2027 — this request is 2.5 days short.");
  });

  it("write a date as the reader reads it", () => {
    expect(messageForCode("TORQ00046", undefined, ["2026-12-31"], "en")).toContain("after 31 Dec 2026");
  });
});

describe("money in an error", () => {
  it("is written as everywhere, not as the backend stores it", () => {
    const text = messageForCode("SAL00008", undefined, ["1234.00 EUR", "2026-12-10"], "en");
    expect(text).toContain("A change to €1,234 is already scheduled on 10 Dec 2026");
  });

  it("keeps cents only when there are some", () => {
    expect(messageForCode("SAL00008", undefined, ["24.25 USD", "2026-12-10"], "en")).toContain("$24.25");
  });
});

describe("messageForError", () => {
  it("reads the code off an ApiError", () => {
    const error = new ConflictError("Category exists", { code: "D00024", status: 409 });

    expect(messageForError(error)).toBe("A category with this name already exists.");
  });

  it("has wording for an unreachable backend", () => {
    expect(messageForError(new BackendUnavailableError("connect ECONNREFUSED"))).toBe(
      ERROR_MESSAGES.E00503 ?? fallbackErrorMessage(),
    );
  });

  it("keeps the message of a plain Error — a hook has already resolved it", () => {
    // useMutation wrappers throw `new Error(result.errorMessage)`, and that message came out of
    // toActionError. Re-resolving it would find no code and lose the reason.
    expect(messageForError(new Error("A category with this name already exists."))).toBe(
      "A category with this name already exists.",
    );
  });

  it("falls back when there is nothing to say", () => {
    expect(messageForError(new Error(""))).toBe(fallbackErrorMessage());
    expect(messageForError("boom")).toBe(fallbackErrorMessage());
    expect(messageForError(undefined)).toBe(fallbackErrorMessage());
  });
});

describe("the dictionary itself", () => {
  it("has no entry that is also listed as server-text — one of the two would be dead", () => {
    const both = [...SERVER_TEXT_CODES].filter((code) => ERROR_MESSAGES[code] !== undefined);

    expect(both).toEqual([]);
  });

  it("has no empty text", () => {
    const empty = Object.entries(ERROR_MESSAGES).filter(([, text]) => text.trim() === "");

    expect(empty).toEqual([]);
  });
});

describe("the text of an error that is not the backend's", () => {
  it("is shown when our own code resolved it", () => {
    expect(messageForError(new Error("That name is taken."))).toBe("That name is taken.");
  });

  it("says the server is out of reach when a request got no answer", () => {
    for (const text of ["Failed to fetch", "NetworkError when attempting to fetch resource.", "Load failed"]) {
      expect(messageForError(new TypeError(text))).toBe(messageForCode("E00503"));
    }
  });

  it("is never the browser's, React's or Next's", () => {
    for (const error of [
      new TypeError("Cannot read properties of undefined (reading 'id')"),
      new SyntaxError("Unexpected token <"),
      new Error("An unexpected response was received from the server."),
      Object.assign(new Error("An error occurred in the Server Components render."), { digest: "123" }),
    ]) {
      expect(messageForError(error)).toBe(fallbackErrorMessage());
    }
  });
});
