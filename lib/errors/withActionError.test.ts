import { ActionStatus } from "@/components/models/ActionStatus";
import { toActionError, withActionError } from "@/lib/errors/withActionError";
import { fallbackErrorMessage } from "@/lib/errors/errorMessages";
import {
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
jest.mock("next/headers", () => ({
  headers: async () => new Headers({ referer: "https://acme.noddo.so/welcome?step=2" }),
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
      new ConflictError("Document folder is not empty", { code: "D00017", status: 409 }),
    );

    expect(result).toEqual({
      status: ActionStatus.ERROR,
      errorMessage: "This folder still has files in it. Empty it first.",
      code: "D00017",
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

    expect(result).toEqual({ status: ActionStatus.ERROR, errorMessage: fallbackErrorMessage() });
  });
});

describe("withActionError", () => {
  beforeEach(() => {
    jest.spyOn(console, "error").mockImplementation(() => undefined);
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("returns SUCCESS with what the body resolved to", async () => {
    const action = withActionError(async (id: string) => ({ id }));

    await expect(action("42")).resolves.toEqual({
      status: ActionStatus.SUCCESS,
      data: { id: "42" },
    });
  });

  it("passes every argument through", async () => {
    const body = jest.fn().mockResolvedValue(undefined);
    const action = withActionError(body as (a: string, b: number) => Promise<void>);

    await action("a", 2);

    expect(body).toHaveBeenCalledWith("a", 2);
  });

  it("catches whatever the body throws", async () => {
    const action = withActionError(async () => {
      throw new ConflictError("Role name already exists", { code: "R00001", status: 409 });
    });

    await expect(action()).resolves.toMatchObject({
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
      building: "Fill this in.",
      name: "Use 120 characters or fewer.",
      days: "Must be 1 or more.",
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

  it("keeps a wrong code an error the form shows", async () => {
    const result = await toActionError(
      new UnauthorizedError("The code is not correct", { code: "AUTH00006", status: 401 }),
    );

    expect(redirect).not.toHaveBeenCalled();
    expect(result.status).toBe(ActionStatus.ERROR);
    expect(result.code).toBe("AUTH00006");
  });
});

