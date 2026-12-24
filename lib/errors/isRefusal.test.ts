import { BackendUnavailableError, NotFoundError, ServerError, ValidationError } from "@/components/clients/exceptions";
import { isRefusal } from "./isRefusal";

describe("isRefusal", () => {
  it("is the backend's own no", () => {
    expect(isRefusal(new NotFoundError("Gone", { status: 404 }))).toBe(true);
    expect(isRefusal(new ValidationError("Used", { status: 422 }))).toBe(true);
  });

  it("is not a server that broke, was out of reach or was too busy, nor a fault of our own", () => {
    for (const error of [
      new BackendUnavailableError("down"),
      new ServerError("Boom", { status: 500 }),
      new ServerError("Slow down", { status: 429 }),
      new TypeError("x is undefined"),
    ]) {
      expect(isRefusal(error)).toBe(false);
    }
  });
});
