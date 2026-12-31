import { Building03Icon } from "@hugeicons/core-free-icons";
import { findSettings, matchAt } from "./findSettings";

const find = (label: string) => ({ label, href: "/", icon: Building03Icon, place: "" });

describe("the Settings search", () => {
  it("matches the start of a word only", () => {
    expect(matchAt("Working days", "work")).toBe(0);
    expect(matchAt("Remote work", "WORK")).toBe(7);
    expect(matchAt("Network", "work")).toBe(-1);
    expect(matchAt("Working days", "  ")).toBe(-1);
  });

  it("puts labels that begin with the term first and keeps the menu's order otherwise", () => {
    const all = ["Remote work", "Working days", "Teams", "Working hours"].map(find);
    expect(findSettings(all, "work").map((one) => one.label)).toEqual(["Working days", "Working hours", "Remote work"]);
  });

  it("finds a page by another word for it, after those found by name", () => {
    const all = [{ ...find("Public holidays"), words: ["bank holidays"] }, find("Bank details")];
    expect(findSettings(all, "bank").map((one) => one.label)).toEqual(["Bank details", "Public holidays"]);
  });
});
