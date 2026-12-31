/** @jest-environment node */
import { HrisApiClient } from "./hrisApiClient";
import { RequestTimeoutError } from "@/components/clients/exceptions";

jest.mock("next/headers", () => ({ cookies: async () => ({ get: () => undefined }), headers: async () => new Map() }));
jest.mock("@/config/publicConfig", () => ({ __esModule: true, default: { auth: { issuerUri: "http://api.test/issuer" } } }));

afterEach(() => jest.useRealTimers());

it("gives up on a server that accepts and stays silent", async () => {
  jest.useFakeTimers();
  global.fetch = jest.fn((_url, init?: RequestInit) => new Promise((_resolve, reject) => {
    init?.signal?.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError")));
  })) as unknown as typeof fetch;

  const read = expect(new HrisApiClient().get("/slow")).rejects.toBeInstanceOf(RequestTimeoutError);
  await jest.advanceTimersByTimeAsync(60_000);
  await read;
});

it("lets an answer that has begun take its time", async () => {
  jest.useFakeTimers();
  let signal: AbortSignal | null | undefined;
  global.fetch = jest.fn(async (_url, init?: RequestInit) => {
    signal = init?.signal;
    return new Response("[]", { headers: { "Content-Type": "application/json" } });
  }) as unknown as typeof fetch;

  await new HrisApiClient().get("/export");
  await jest.advanceTimersByTimeAsync(600_000);
  expect(signal?.aborted).toBe(false);
});
