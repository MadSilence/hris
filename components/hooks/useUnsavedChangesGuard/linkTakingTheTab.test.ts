import { linkTakingTheTab } from "./linkTakingTheTab";

const click = (attributes: Record<string, string>, init: MouseEventInit = {}): URL | null => {
  const link = document.createElement("a");
  Object.entries(attributes).forEach(([name, value]) => link.setAttribute(name, value));
  document.body.append(link);
  let answer: URL | null = null;
  link.addEventListener("click", (event) => {
    answer = linkTakingTheTab(event);
    event.preventDefault();
  });
  link.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, button: 0, ...init }));
  link.remove();
  return answer;
};

describe("a click that would take this tab away", () => {
  it("is a plain click on a link of ours", () => {
    expect(click({ href: "/people?tab=pay" })?.search).toBe("?tab=pay");
  });

  it.each<[string, Record<string, string>, MouseEventInit]>([
    ["Alt-click, which saves the link", { href: "/people" }, { altKey: true }],
    ["Ctrl-click", { href: "/people" }, { ctrlKey: true }],
    ["the middle button", { href: "/people" }, { button: 1 }],
    ["a download", { href: "/people", download: "" }, {}],
    ["a new tab", { href: "/people", target: "_blank" }, {}],
    ["another site", { href: "https://example.com/people" }, {}],
  ])("is not %s", (_name, attributes, init) => {
    expect(click(attributes, init)).toBeNull();
  });
});
