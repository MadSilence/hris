/** @jest-environment node */
import jsonwebtoken from "jsonwebtoken";
import { withBearer } from "./bearerScope";
import { callerId } from "./callerId";

let mockCookie: string | undefined;
jest.mock("next/headers", () => ({ cookies: async () => ({ get: () => (mockCookie ? { value: mockCookie } : undefined) }) }));

const tokenOf = (sub: string) => jsonwebtoken.sign({ sub }, "a-test-only-key");

it("is the person of the token the calls use: the scoped one before the cookie's", async () => {
  mockCookie = tokenOf("browser");
  expect(await callerId()).toBe("browser");
  expect(await withBearer(tokenOf("chat"), callerId)).toBe("chat");
});

it("is nobody without a token, or with one that cannot be read", async () => {
  mockCookie = undefined;
  expect(await callerId()).toBeNull();
  mockCookie = "not-a-token";
  expect(await callerId()).toBeNull();
});
