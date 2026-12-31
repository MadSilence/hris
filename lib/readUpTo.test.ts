/** @jest-environment node */
import { readUpTo } from "./readUpTo";

const streamed = (chunks: string[], onPull: () => void = () => undefined) => {
  const left = [...chunks];
  const body = new ReadableStream({
    pull(controller) {
      onPull();
      const next = left.shift();
      if (next === undefined) controller.close();
      else controller.enqueue(new TextEncoder().encode(next));
    },
  }, { highWaterMark: 0 });
  return new Request("http://acme.test/", { method: "POST", body, duplex: "half" } as RequestInit);
};

describe("readUpTo", () => {
  it("reads a body within the limit", async () => {
    expect(await readUpTo(streamed(["ab", "cd"]), 4)).toBe("abcd");
    expect(await readUpTo(new Request("http://acme.test/", { method: "POST" }), 4)).toBe("");
  });

  it("stops reading once the limit is passed, whatever the length said", async () => {
    let pulls = 0;
    expect(await readUpTo(streamed(["abc", "def", "ghi", "jkl"], () => { pulls++; }), 4)).toBeNull();
    expect(pulls).toBe(2);
  });
});
