/** @jest-environment node */
import { streamBinary } from "./exportResponse";

const file = (headers: Record<string, string>) => new Response("bytes", { status: 206, headers });

describe("streamBinary", () => {
  it("hands on the body, the status, the type and the disposition, and no other header", async () => {
    const answer = streamBinary(file({ "content-type": "text/csv", "content-disposition": 'inline; filename="a.csv"', "x-internal": "1" }));
    expect(answer.status).toBe(206);
    expect(Object.fromEntries(answer.headers)).toEqual({ "content-type": "text/csv", "content-disposition": 'inline; filename="a.csv"' });
    await expect(answer.text()).resolves.toBe("bytes");
  });

  it("sends a download when the backend does not say, under the fallback name if there is one", () => {
    const bare = () => new Response(new Uint8Array([1]));
    expect(streamBinary(bare()).headers.get("content-disposition")).toBe("attachment");
    expect(streamBinary(bare()).headers.get("content-type")).toBe("application/octet-stream");
    expect(streamBinary(bare(), { fallbackName: "documents.zip" }).headers.get("content-disposition")).toBe('attachment; filename="documents.zip"');
  });

  it("lets only the reader's own browser keep it, and only when asked", () => {
    expect(streamBinary(file({})).headers.get("cache-control")).toBeNull();
    expect(streamBinary(file({}), { privateCache: true }).headers.get("cache-control")).toBe("private, max-age=300");
  });
});
