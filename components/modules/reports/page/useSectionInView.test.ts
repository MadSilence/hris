import { currentAnchor } from "./useSectionInView";

describe("currentAnchor", () => {
  const tops = [
    { id: "people", top: -900 },
    { id: "hiring", top: -200 },
    { id: "leaving", top: 150 },
    { id: "time-off", top: 700 },
  ];

  it("is the last section whose heading reached the top quarter", () => {
    expect(currentAnchor(tops, 1112, false)).toBe("leaving");
  });

  it("keeps the section above while the next heading is still low on the screen", () => {
    expect(currentAnchor([{ id: "people", top: -900 }, { id: "hiring", top: 600 }], 1112, false)).toBe("people");
  });

  it("is the last heading on screen at the end of the page", () => {
    expect(currentAnchor(tops, 1112, true)).toBe("time-off");
  });

  it("is the first section before anything is scrolled", () => {
    expect(currentAnchor([{ id: "people", top: 400 }, { id: "hiring", top: 1400 }], 1112, false)).toBe("people");
  });
});
