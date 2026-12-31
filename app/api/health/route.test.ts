/** @jest-environment node */
import { GET } from "./route";

jest.mock("next/headers", () => ({ cookies: async () => ({ get: () => ({ value: "tok" }) }), headers: async () => new Map() }));
jest.mock("@/config/publicConfig", () => ({ __esModule: true, default: { auth: { issuerUri: "http://inner.api/issuer" } } }));

const fetchMock = jest.fn();
beforeEach(() => {
  fetchMock.mockReset();
  global.fetch = fetchMock;
});

it("is up when the server is alive, and asks without anybody's session", async () => {
  fetchMock.mockResolvedValue(new Response("{}"));
  expect((await GET()).status).toBe(200);
  const [url, init] = fetchMock.mock.calls[0];
  expect(url).toBe("http://inner.api/actuator/health/liveness");
  expect(init.headers.get("Authorization")).toBeNull();
});

it("is down when the server refuses or is out of reach, and does not say where it is", async () => {
  fetchMock.mockResolvedValue(new Response("{}", { status: 503 }));
  expect((await GET()).status).toBe(503);
  fetchMock.mockRejectedValue(new TypeError("fetch failed"));
  const answer = await GET();
  expect(answer.status).toBe(503);
  expect(await answer.text()).not.toContain("inner.api");
});
