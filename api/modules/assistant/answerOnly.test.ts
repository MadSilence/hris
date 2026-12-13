/**
 * @jest-environment node
 */
import { withoutFaces } from "./answerOnly";

describe("what the model reads of a tool's answer", () => {
  it("leaves out photos and the filters only the answer's link repeats, at any depth", () => {
    const raw = {
      people: [{ id: "p1", name: "Anna Lee", avatarUrl: "https://x/anna.png" }],
      total: 24,
      appliedFilters: [{ field: "sys:department", op: "in_subtree", values: ["eng"] }],
    };
    expect(withoutFaces(raw)).toEqual({ people: [{ id: "p1", name: "Anna Lee" }], total: 24 });
  });
});
