/**
 * @jest-environment node
 */
import { GET } from "./route";
import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import { NotFoundError, ServerError } from "@/components/clients/exceptions";

jest.mock("@/api/clients/hrisApiClient/hrisApiClient", () => ({
  hrisApiClient: { fetch: jest.fn() },
}));

const call = (token: string) => GET(new Request("http://localhost/api/calendar-feeds/ics/x"), { params: Promise.resolve({ token }) });

describe("the calendar feed proxy", () => {
  it("tells a calendar app that reads too often to come back later, not that the feed is gone", async () => {
    jest.mocked(hrisApiClient.fetch).mockRejectedValue(new ServerError("Too many", { status: 429 }));

    const response = await call("abc.ics");

    expect(response.status).toBe(429);
    expect(response.headers.get("Retry-After")).toBe("3600");
  });

  it("answers not found for a token the backend does not know", async () => {
    jest.mocked(hrisApiClient.fetch).mockRejectedValue(new NotFoundError("gone", { status: 404 }));

    expect((await call("abc.ics")).status).toBe(404);
  });
});
