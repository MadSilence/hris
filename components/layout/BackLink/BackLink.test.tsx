import { render, screen } from "@testing-library/react";
import BackLink from "./BackLink";

let trail: { url: string; label: string; scroll: number }[] = [];
jest.mock("@/lib/navigation/backTrail", () => ({
  previousScreen: () => trail.at(-1) ?? null,
  subscribeToTrail: () => () => undefined,
}));

const parent = { href: "/hub", label: "Company hub" };

describe("BackLink", () => {
  beforeEach(() => {
    trail = [];
  });

  it("names the parent even when another screen came before", () => {
    trail = [{ url: "/hub/handbook/office-hours", label: "Office hours", scroll: 0 }];
    render(<BackLink parent={parent} />);
    expect(screen.getByRole("link", { name: "Company hub" })).toHaveAttribute("href", "/hub");
  });

  it("returns to the parent as it was left when the parent came just before", () => {
    trail = [{ url: "/hub?tab=news", label: "Hub", scroll: 120 }];
    render(<BackLink parent={parent} />);
    expect(screen.getByRole("link", { name: "Company hub" })).toHaveAttribute("href", "/hub?tab=news");
  });

  it("follows the trail only where the screen asks for it", () => {
    trail = [{ url: "/organization/people/a/time-off", label: "Ada Lovelace", scroll: 0 }];
    render(<BackLink parent={parent} followTrail={(entry) => entry.url.startsWith("/organization/people/")} />);
    expect(screen.getByRole("link", { name: "Ada Lovelace" })).toHaveAttribute("href", "/organization/people/a/time-off");
  });
});
