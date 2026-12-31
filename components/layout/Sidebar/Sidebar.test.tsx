import { useState } from "react";
import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  AiMagicIcon,
  Calendar03Icon,
  CheckListIcon,
  Home01Icon,
  InboxIcon,
  Megaphone01Icon,
  Settings01Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";
import { PhoneBar } from "@/components/layout/PhoneBar";
import AppSidebar, { type NavItem } from "./Sidebar";

let mockPathname = "/chat";
jest.mock("@/components/hooks/useUser/useUser", () => ({
  useUser: (id: string) => ({ data: id === "anna" ? { firstName: "Anna", lastName: "Miller" } : undefined }),
}));
jest.mock("next/navigation", () => ({ usePathname: () => mockPathname, useRouter: () => ({ push: jest.fn() }) }));

const labels = { personal: "Personal", company: "Company" };

const items: NavItem[] = [
  { label: "Home", href: "/dashboard", icon: Home01Icon },
  { label: "Chat", href: "/chat", icon: AiMagicIcon, accent: true },
  { label: "Inbox", href: "/inbox", icon: InboxIcon, badge: 3, group: "personal" },
  { label: "Tasks", href: "/tasks", icon: CheckListIcon, group: "personal" },
  { label: "Organization", href: "/organization/people", icon: UserGroupIcon, group: "company" },
  { label: "Calendar", href: "/calendar", icon: Calendar03Icon, group: "company" },
  { label: "Company hub", href: "/hub", icon: Megaphone01Icon, group: "company" },
];

const renderSidebar = (topItems: NavItem[], onSearch = jest.fn()) =>
  render(
    <AppSidebar
      topItems={topItems}
      groupLabels={labels}
      bottomItems={[{ label: "Settings", href: "/settings", icon: Settings01Icon }]}
      profile={{ id: "u1", name: "Anna Petrova" }}
      onSearch={onSearch}
      onSignOut={jest.fn()}
    />,
  );

/** The sidebar's rows in reading order: links by their name, group labels by their text. */
const rows = () =>
  Array.from(document.querySelectorAll("[data-slot='sidebar-content'] :is(li, [data-slot='sidebar-group-label'])"))
    .map((li) => (li.getAttribute("data-slot") === "sidebar-group-label" ? `[${li.textContent}]` : li.querySelector("a")?.textContent?.replace(/\d+$/, "")))
    .filter(Boolean);

describe("Sidebar (the 30 Nov structure)", () => {
  it("puts Home and Chat on top, then Personal and Company under their labels", () => {
    renderSidebar(items);
    expect(rows()).toEqual(["Home", "Chat", "[Personal]", "Inbox", "Tasks", "[Company]", "Organization", "Calendar", "Company hub"]);
  });

  it("hides a group's label when every item under it is hidden", () => {
    renderSidebar(items.filter((item) => item.group !== "company"));
    expect(screen.getByText("Personal")).toBeInTheDocument();
    expect(screen.queryByText("Company")).not.toBeInTheDocument();
  });

  it("draws Chat in the accent always, and leads to /chat", () => {
    renderSidebar(items);
    const chat = screen.getByRole("link", { name: "Chat" });
    expect(chat).toHaveAttribute("href", "/chat");
    expect(chat.className).toContain("text-accent-text");
    const home = screen.getAllByRole("link", { name: "Home" }).find((link) => link.textContent === "Home");
    expect(home?.className).not.toContain("text-accent-text");
  });

  it("opens the command search from the search field, the shortcut as plain text", () => {
    const onSearch = jest.fn();
    renderSidebar(items, onSearch);
    const search = screen.getByRole("button", { name: /Search/ });
    expect(search.className).toContain("border-field");
    expect(search.className).toContain("bg-transparent");
    fireEvent.click(search);
    expect(onSearch).toHaveBeenCalled();
  });

  it("offers the person's own things in the account menu, Log out in the accent and no Change password", async () => {
    const user = userEvent.setup();
    const onBack = jest.fn();
    render(
      <AppSidebar
        topItems={items}
        groupLabels={labels}
        bottomItems={[]}
        profile={{ id: "u1", name: "Anna Petrova" }}
        onSearch={jest.fn()}
        onSignOut={jest.fn()}
        showTimeOff
        showAttendance
        onBackToMyAccount={onBack}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Your account" }));

    const names = screen.getAllByRole("menuitem").map((item) => item.textContent);
    expect(names).toEqual(["My profile", "My time off", "My attendance", "My preferences", "Back to my account", "Log out"]);
    expect(screen.getByRole("menuitem", { name: "Log out" }).className).toContain("text-accent");
    await user.click(screen.getByRole("menuitem", { name: "Back to my account" }));
    expect(onBack).toHaveBeenCalled();
  });
});

describe("Sidebar — one lit item", () => {
  const litLinks = () => Array.from(document.querySelectorAll("a[aria-current='page']")).map((a) => a.textContent?.replace(/\d+$/, ""));

  afterEach(() => {
    window.sessionStorage.clear();
    mockPathname = "/chat";
  });

  it("lights the page's own section", () => {
    renderSidebar(items);
    expect(litLinks()).toEqual(["Chat"]);
  });

  it("keeps the inbox lit, and only the inbox, on a page opened from it", () => {
    window.sessionStorage.setItem("hris_back_trail", JSON.stringify([{ url: "/inbox?tab=all", label: "Inbox", scroll: 0 }]));
    mockPathname = "/hub/handbook/00000000-0000-4000-8000-000000000003";
    renderSidebar(items);
    expect(litLinks()).toEqual(["Inbox"]);
  });

  it("lights the section itself when it is opened after the inbox", () => {
    window.sessionStorage.setItem("hris_back_trail", JSON.stringify([{ url: "/inbox", label: "Inbox", scroll: 0 }]));
    mockPathname = "/tasks";
    renderSidebar(items);
    expect(litLinks()).toEqual(["Tasks"]);
  });

  it("lights the inbox, not Forms, on a form to fill in opened from Home", () => {
    const withForms = [...items, { label: "Forms", href: "/forms", icon: CheckListIcon, group: "company" as const }];
    window.sessionStorage.setItem("hris_back_trail", JSON.stringify([{ url: "/dashboard", label: "Home", scroll: 0 }]));
    mockPathname = "/forms/answer/00000000-0000-4000-8000-000000000009";
    renderSidebar(withForms);
    expect(litLinks()).toEqual(["Inbox"]);
  });

  it("lights nothing on one's own profile, and Organization on a colleague's", () => {
    const own = "/organization/people/00000000-0000-4000-8000-000000000001/personal-info";
    mockPathname = own;
    const { unmount } = render(
      <AppSidebar topItems={items} groupLabels={labels} bottomItems={[]} onSearch={jest.fn()} onSignOut={jest.fn()}
        profile={{ id: "00000000-0000-4000-8000-000000000001", name: "Anna Petrova" }} />,
    );
    expect(litLinks()).toEqual([]);
    unmount();

    mockPathname = "/organization/people/00000000-0000-4000-8000-000000000002/personal-info";
    renderSidebar(items);
    expect(litLinks()).toEqual(["Organization"]);
  });
});

describe("the lists of the sidebar", () => {
  it("hold only list items, each group's list named by its label", () => {
    renderSidebar(items);
    document.querySelectorAll("[data-slot='sidebar-content'] ul").forEach((list) => {
      expect(Array.from(list.children).every((child) => child.tagName === "LI" && !child.hasAttribute("role"))).toBe(true);
    });
    expect(screen.getByRole("list", { name: "Personal" })).toBeInTheDocument();
  });

  describe("on a phone", () => {
    const ME = "4b0f7a3e-1c2d-4e5f-8a9b-0c1d2e3f4a5b";
    const width = window.innerWidth;
    beforeEach(() => Object.defineProperty(window, "innerWidth", { configurable: true, writable: true, value: 390 }));
    afterEach(() => Object.defineProperty(window, "innerWidth", { configurable: true, writable: true, value: width }));

    const Phone = ({ onSearch = jest.fn() }: { onSearch?: () => void }) => {
      const [open, setOpen] = useState(false);
      return (
        <>
          <PhoneBar sections={items} profileId={ME} companyName="Acme" waiting={3} onMenu={() => setOpen(true)} />
          <AppSidebar topItems={items} groupLabels={labels} bottomItems={[]} profile={{ id: "u1", name: "Anna Petrova" }}
            onSearch={onSearch} onSignOut={jest.fn()} menuOpen={open} onMenuOpenChange={setOpen} collapsed />
        </>
      );
    };

    it("is a sheet the bar opens; × closes it and the focus returns to the bar's button", async () => {
      const user = userEvent.setup();
      render(<Phone />);
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(screen.getByRole("link", { name: "Inbox, 3 waiting on you" })).toHaveAttribute("href", "/inbox");
      await user.click(screen.getByRole("button", { name: "Open menu" }));
      const close = within(screen.getByRole("dialog")).getByRole("button", { name: "Close" });
      expect(close).toHaveFocus();
      expect(within(screen.getByRole("dialog")).getByRole("link", { name: /Inbox/ })).toHaveTextContent("3");
      await user.click(close);
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Open menu" })).toHaveFocus();
    });

    it("closes when a row is chosen", async () => {
      const user = userEvent.setup();
      render(<Phone />);
      await user.click(screen.getByRole("button", { name: "Open menu" }));
      await user.click(within(screen.getByRole("dialog")).getByRole("link", { name: "Tasks" }));
      expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("names the section in the bar, one's own profile and a page of no section too", () => {
      mockPathname = "/calendar";
      const { unmount } = render(<Phone />);
      expect(screen.getByRole("banner")).toHaveTextContent("Calendar");
      unmount();
      mockPathname = `/organization/people/${ME}/personal`;
      const own = render(<Phone />);
      expect(screen.getByRole("banner")).toHaveTextContent("My profile");
      own.unmount();
      mockPathname = "/organization/people/anna";
      const colleague = render(<Phone />);
      expect(screen.getByRole("banner")).toHaveTextContent("Anna Miller");
      colleague.unmount();
      mockPathname = "/proposals/1";
      render(<Phone />);
      expect(screen.getByRole("banner")).toHaveTextContent("Acme");
      mockPathname = "/chat";
    });
  });
});
