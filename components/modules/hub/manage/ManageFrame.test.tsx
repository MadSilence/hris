import { render, screen } from "@testing-library/react";
import { ManageFrame } from "./ManageFrame";

let mockBefore: { url: string; label: string; scroll: number } | null = null;
jest.mock("@/lib/navigation/backTrail", () => ({ previousScreen: () => mockBefore, subscribeToTrail: () => () => undefined }));
jest.mock("next/navigation", () => ({ usePathname: () => "/hub/manage/pages" }));
jest.mock("@/components/auth", () => ({ useCanAccess: () => true, PermissionGate: () => null }));

describe("Manage hub's back link", () => {
  it.each([
    ["Settings", { url: "/settings", label: "Settings", scroll: 0 }, "/settings"],
    ["Company hub", { url: "/calendar", label: "Calendar", scroll: 0 }, "/hub"],
    ["Company hub", null, "/hub"],
  ])("reads %s after %j", (name, before, href) => {
    mockBefore = before;
    render(<ManageFrame>{null}</ManageFrame>);
    expect(screen.getByRole("link", { name })).toHaveAttribute("href", href);
  });
});
