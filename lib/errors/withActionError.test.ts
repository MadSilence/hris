import { ActionStatus } from "@/components/models/ActionStatus";
import { runAction, toActionError } from "@/lib/errors/withActionError";
import { fallbackErrorMessage } from "@/lib/errors/errorMessages";
import {
  ApiError,
  BackendUnavailableError,
  ConflictError,
  ServerError,
  UnauthorizedError,
  ValidationError,
} from "@/components/clients/exceptions";
import { redirect } from "next/navigation";

jest.mock("next/navigation", () => ({
  redirect: jest.fn(),
}));
const PAGE = "https://acme.noddo.so/welcome?step=2";
let mockReferer = PAGE;
const mockSetCookie = jest.fn();
jest.mock("next/headers", () => ({
  cookies: async () => ({ set: mockSetCookie }),
  headers: async () => new Headers({ referer: mockReferer }),
}));

describe("toActionError", () => {
  beforeEach(() => {
    jest.spyOn(console, "error").mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("turns a domain refusal into the dictionary text plus its code", async () => {
    const result = await toActionError(
      new ConflictError("Category exists", { code: "D00024", status: 409 }),
    );

    expect(result).toEqual({
      status: ActionStatus.ERROR,
      errorMessage: "A category with this name already exists.",
      code: "D00024",
      fieldErrors: undefined,
      requestId: undefined,
    });
  });

  it("passes fieldErrors through so the message can sit next to its field", async () => {
    const fieldErrors = { "holidays[3]": 'Overlaps "Christmas"' };
    const result = await toActionError(
      new ValidationError("Validation error.", { code: "V00001", status: 422, fieldErrors }),
    );

    expect(result.fieldErrors).toEqual(fieldErrors);
  });

  it("carries the request id for a failure nobody expected", async () => {
    const result = await toActionError(
      new ServerError("Unspecified error", { code: "E00000", status: 500, requestId: "req-7" }),
    );

    expect(result.requestId).toBe("req-7");
  });

  it("carries no request id when the backend was never reached", async () => {
    const result = await toActionError(new BackendUnavailableError("connect ECONNREFUSED"));

    expect(result.requestId).toBeUndefined();
  });

  it("falls back for an error that never came from the API", async () => {
    const result = await toActionError(new Error("boom"));

    expect(result).toEqual({ status: ActionStatus.ERROR, errorMessage: fallbackErrorMessage(), unexpected: true });
  });

  it("says which failures nobody meant, and not of a refusal", async () => {
    const failed = await toActionError(new ApiError("Storage is down", { code: "D00004", status: 500 }));
    const refused = await toActionError(new ConflictError("Taken", { code: "R00001", status: 409 }));

    expect(failed.unexpected).toBe(true);
    expect(refused).not.toHaveProperty("unexpected");
  });
});

describe("runAction", () => {
  beforeEach(() => {
    jest.spyOn(console, "error").mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("returns SUCCESS with what the body resolved to", async () => {
    await expect(runAction("test", async () => ({ id: "42" }))).resolves.toEqual({
      status: ActionStatus.SUCCESS,
      data: { id: "42" },
    });
  });

  it("catches whatever the body throws", async () => {
    const answer = runAction("test", async () => {
      throw new ConflictError("Role name already exists", { code: "R00001", status: 409 });
    });

    await expect(answer).resolves.toMatchObject({
      status: ActionStatus.ERROR,
      code: "R00001",
      errorMessage: "A role with this name already exists.",
    });
  });
});

describe("the field-bound message", () => {
  const boundError = (code: string, message: string) =>
    new ConflictError(message, { status: 409, code, fieldErrors: { name: message } });

  it("puts the dictionary's words under the field, not the backend's", async () => {
    const result = await toActionError(boundError("JF00001", "Provided job family name already exists"));

    expect(result.fieldErrors).toEqual({
      name: "A job family with this name already exists.",
    });
  });

  it("leaves a map the backend built deliberately alone", async () => {
    const error = new ConflictError("Overlapping dates", {
      status: 409,
      code: "PH00003",
      fieldErrors: { "2026-01-01": "Overlaps New Year", "2026-05-01": "Overlaps Labour Day" },
    });

    expect((await toActionError(error)).fieldErrors).toEqual({
      "2026-01-01": "Overlaps New Year",
      "2026-05-01": "Overlaps Labour Day",
    });
  });

  it("puts the validation library's English into the reader's words", async () => {
    const error = new ValidationError("Validation failed", {
      status: 422,
      code: "V00001",
      fieldErrors: {
        building: "must not be blank",
        name: "size must be between 0 and 120",
        days: "must be greater than or equal to 1",
        ends: "Ends before it starts",
      },
    });

    expect((await toActionError(error)).fieldErrors).toEqual({
      building: "Fill this in",
      name: "Use 120 characters or fewer",
      days: "Must be 1 or more",
      ends: "Ends before it starts",
    });
  });
});

describe("toActionError and an ended session", () => {
  beforeEach(() => {
    jest.spyOn(console, "error").mockImplementation(() => undefined);
    (redirect as unknown as jest.Mock).mockReset().mockImplementation(() => {
      throw new Error("NEXT_REDIRECT");
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("sends the person to the login, back to the page they were on", async () => {
    await expect(
      toActionError(new UnauthorizedError("Session ended", { code: "SESSION_ENDED", status: 401 })),
    ).rejects.toThrow("NEXT_REDIRECT");

    expect(redirect).toHaveBeenCalledWith("/login?next=%2Fwelcome%3Fstep%3D2&reason=ended");
  });

  it("takes the dead session's cookies away, and only then", async () => {
    await expect(
      toActionError(new UnauthorizedError("Session ended", { code: "SESSION_ENDED", status: 401 })),
    ).rejects.toThrow("NEXT_REDIRECT");
    expect(mockSetCookie.mock.calls.map(([c]) => [c.name, c.value, c.maxAge])).toEqual([
      ["__Host-access_token", "", 0],
      ["__Host-refresh_token", "", 0],
      ["__Host-has_session", "", 0],
    ]);

    mockSetCookie.mockClear();
    await toActionError(new UnauthorizedError("Raced", { code: "REFRESH_RACE", status: 401 }));
    expect(mockSetCookie).not.toHaveBeenCalled();
  });

  it("keeps the page to return to when a late save is refused on the login itself", async () => {
    const login = "/login?next=%2Fhub&reason=ended";
    mockReferer = `https://acme.noddo.so${login}`;

    await expect(
      toActionError(new UnauthorizedError("Session ended", { code: "SESSION_ENDED", status: 401 })),
    ).rejects.toThrow("NEXT_REDIRECT");

    expect(redirect).toHaveBeenCalledWith(login);
    mockReferer = PAGE;
  });

  it("keeps a wrong code an error the form shows", async () => {
    const result = await toActionError(
      new UnauthorizedError("The code is not correct", { code: "AUTH00006", status: 401 }),
    );

    expect(redirect).not.toHaveBeenCalled();
    expect(result.status).toBe(ActionStatus.ERROR);
    expect(result.code).toBe("AUTH00006");
  });
});

