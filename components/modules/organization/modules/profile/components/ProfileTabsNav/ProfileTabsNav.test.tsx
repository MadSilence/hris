import { render, screen } from "@testing-library/react";

import type { Task } from "@/models/lifecycle";
import { ProfileTabsNav } from "./ProfileTabsNav";

const push = jest.fn();
const replace = jest.fn();
let pathname = "/organization/people/u1/personal";

jest.mock("next/navigation", () => ({
  usePathname: () => pathname,
  useRouter: () => ({ push, replace }),
}));

let mockTasks: Partial<Task>[] = [];
jest.mock("@/components/modules/lifecycle/hooks/useLifecycleQueries", () => ({ useMyTasks: () => ({ data: mockTasks }) }));

let viewerId = "someone-else";
jest.mock("@/components/providers/CurrentUserProvider", () => ({
  useCurrentUser: () => ({ user: { id: viewerId } }),
}));

/**
 * The tabs read one thing: what the server says this caller may do **to this person**. Both the presence and the
 * absence of a capability are pinned here.
 */
describe("ProfileTabsNav", () => {
  // Radix puts `role="tab"` on the anchor it renders through `asChild`, so the trigger is a tab
  // rather than a link as far as the accessibility tree is concerned.
  beforeEach(() => {
    viewerId = "someone-else";
    pathname = "/organization/people/u1/personal";
    replace.mockReset();
  });

  // Public profile carries no resource. Notes needs PEOPLE.NOTES, Forms PEOPLE.FORMS, Tasks PEOPLE.LIFECYCLE_PROCESSES
  // (or one's own profile), Salary PEOPLE.SALARY (or one's own).
  const UNGATED = ["Public profile", "Personal info"];

  const tabNames = () => screen.getAllByRole("tab").map((tab) => tab.textContent);

  it("marks Documents while a file is asked for there", () => {
    mockTasks = [{ id: "t1", kind: "DOCUMENT", processId: null, status: "OPEN", subject: { id: "u1", name: "Ada" } }];
    const { rerender } = render(<ProfileTabsNav userId="u1" capabilities={{ "PEOPLE.DOCUMENTS": ["VIEW"] }} />);
    expect(screen.getByRole("img", { name: "A file is asked for here" })).toBeInTheDocument();
    rerender(<ProfileTabsNav userId="u2" capabilities={{ "PEOPLE.DOCUMENTS": ["VIEW"] }} />);
    expect(screen.queryByRole("img")).toBeNull();
    mockTasks = [];
  });

  it("shows a gated tab when the caller holds VIEW on this person", () => {
    render(
      <ProfileTabsNav
        userId="u1"
        capabilities={{
          "PEOPLE.DOCUMENTS": ["VIEW"],
          "PEOPLE.TIME_OFF": ["VIEW", "EDIT"],
          "PEOPLE.NOTES": ["VIEW"],
          "PEOPLE.FORMS": ["VIEW"],
          "PEOPLE.LIFECYCLE_PROCESSES": ["VIEW"],
        }}
      />
    );

    expect(tabNames()).toEqual([
      "Public profile", "Personal info", "Documents", "Time off", "Forms", "Tasks", "Notes",
    ]);
    expect(screen.getByRole("tab", { name: "Time off" })).toHaveAttribute(
      "href",
      "/organization/people/u1/time-off"
    );
  });

  it("hides a tab the caller may not view on this person", () => {
    render(
      <ProfileTabsNav userId="u1" capabilities={{ "PEOPLE.DOCUMENTS": ["VIEW"] }}/>
    );

    expect(tabNames()).toEqual([
      "Public profile", "Personal info", "Documents",
    ]);
  });

  it("hides a tab granted an action other than VIEW", () => {
    // EDIT without VIEW is not a reading right — the tab would open onto a refusal.
    render(<ProfileTabsNav userId="u1" capabilities={{ "PEOPLE.TIME_OFF": ["EDIT"] }}/>);

    expect(tabNames()).toEqual(UNGATED);
  });

  it("keeps the ungated tabs when no capability map arrived at all", () => {
    // The ungated tabs are the floor: whatever went wrong upstream, the profile still opens.
    render(<ProfileTabsNav userId="u1"/>);

    expect(tabNames()).toEqual(UNGATED);
  });

  // The person's own Notes tab comes with the first note shown to them — the server's VIEW on themself.
  it("shows Notes only with VIEW on the person's notes", () => {
    viewerId = "u1";
    const { rerender } = render(<ProfileTabsNav userId="u1" capabilities={{}}/>);
    expect(tabNames()).not.toContain("Notes");
    rerender(<ProfileTabsNav userId="u1" capabilities={{ "PEOPLE.NOTES": ["VIEW"] }}/>);
    expect(tabNames()).toContain("Notes");
  });

  // A colleague without access to the person's processes has no Tasks tab; the person themself always has it.
  it("shows Tasks to whoever sees the person's processes and to the person, nobody else", () => {
    const { unmount } = render(<ProfileTabsNav userId="u1" capabilities={{}}/>);
    expect(tabNames()).not.toContain("Tasks");
    unmount();
    const second = render(<ProfileTabsNav userId="u1" capabilities={{ "PEOPLE.LIFECYCLE_PROCESSES": ["VIEW"] }}/>);
    expect(tabNames()).toContain("Tasks");
    second.unmount();
    viewerId = "u1";
    render(<ProfileTabsNav userId="u1" capabilities={{}}/>);
    expect(tabNames()).toContain("Tasks");
  });

  // Salary is its own right — the manager and any colleague without it have no Salary tab; the person
  // always sees their own.
  it("shows Salary to a holder of the salary right and to the person, nobody else", () => {
    const { unmount } = render(<ProfileTabsNav userId="u1" managerId="boss" capabilities={{ "PEOPLE.PROFILE": ["VIEW"] }}/>);
    expect(tabNames()).not.toContain("Salary");
    unmount();
    viewerId = "boss";
    const second = render(<ProfileTabsNav userId="u1" managerId="boss" capabilities={{}}/>);
    expect(tabNames()).not.toContain("Salary");
    second.unmount();
    viewerId = "someone-else";
    const third = render(<ProfileTabsNav userId="u1" capabilities={{ "PEOPLE.SALARY": ["VIEW"] }}/>);
    expect(tabNames()).toEqual(["Public profile", "Personal info", "Salary"]);
    third.unmount();
    viewerId = "u1";
    render(<ProfileTabsNav userId="u1" capabilities={{}}/>);
    expect(tabNames()).toContain("Salary");
  });

  // Forms follows the server's flag on this person: the person's own, or the right on them — not a manager's place.
  it("shows Forms only where the server says the reader may read this person's forms", () => {
    viewerId = "boss";
    const { unmount } = render(<ProfileTabsNav userId="u1" managerId="boss" capabilities={{ "PEOPLE.PROFILE": ["VIEW"] }}/>);
    expect(tabNames()).not.toContain("Forms");
    unmount();
    render(<ProfileTabsNav userId="u1" managerId="boss" capabilities={{ "PEOPLE.FORMS": ["VIEW"] }}/>);
    expect(tabNames()).toContain("Forms");
  });

  // Reviews shows to the person, their line manager and REVIEWS.RESULT holders — nobody else.
  it("shows Reviews to the person themself", () => {
    viewerId = "u1";
    render(<ProfileTabsNav userId="u1"/>);
    expect(tabNames()).toContain("Reviews");
  });

  it("shows Reviews to the person's line manager", () => {
    viewerId = "boss";
    render(<ProfileTabsNav userId="u1" managerId="boss"/>);
    expect(tabNames()).toContain("Reviews");
  });

  it("shows Reviews to a holder of the result right on this person, and hides it from anybody else", () => {
    const { unmount } = render(<ProfileTabsNav userId="u1" managerId="boss" capabilities={{ "REVIEWS.RESULT": ["VIEW"] }}/>);
    expect(tabNames()).toContain("Reviews");
    unmount();
    render(<ProfileTabsNav userId="u1" managerId="boss"/>);
    expect(tabNames()).not.toContain("Reviews");
  });

  // A hidden tab opened by its address sends the reader to the first tab they may see.
  it("sends a reader who typed a hidden tab's address to their first visible tab", () => {
    pathname = "/organization/people/u1/attendance";
    render(<ProfileTabsNav userId="u1" capabilities={{ "PEOPLE.DOCUMENTS": ["VIEW"] }}/>);

    expect(replace).toHaveBeenCalledWith("/organization/people/u1/public-profile");
  });

  it("leaves a reader on a tab they may see where they are", () => {
    pathname = "/organization/people/u1/time-off";
    render(<ProfileTabsNav userId="u1" capabilities={{ "PEOPLE.TIME_OFF": ["VIEW"] }}/>);

    expect(replace).not.toHaveBeenCalled();
  });

  it("does not move anybody before the capability map has arrived", () => {
    pathname = "/organization/people/u1/time-off";
    render(<ProfileTabsNav userId="u1"/>);

    expect(replace).not.toHaveBeenCalled();
  });

  it("sends nobody away from Reviews who may read it as the person", () => {
    viewerId = "u1";
    pathname = "/organization/people/u1/reviews";
    render(<ProfileTabsNav userId="u1" capabilities={{}}/>);

    expect(replace).not.toHaveBeenCalled();
  });
});
