import { fireEvent, render, screen } from "@testing-library/react";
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
import AppSidebar, { type NavItem } from "./Sidebar";

jest.mock("next/navigation", () => ({ usePathname: () => "/chat", useRouter: () => ({ push: jest.fn() }) }));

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
  Array.from(document.querySelectorAll("[data-slot='sidebar-content'] li"))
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

  afterEach(() => window.sessionStorage.clear());

  it("lights the page's own section", () => {
    renderSidebar(items);
    expect(litLinks()).toEqual(["Chat"]);
  });

  it("keeps the inbox lit, and only the inbox, on a page opened from it", () => {
    window.sessionStorage.setItem("hris_back_trail", JSON.stringify([{ url: "/inbox?tab=all", label: "Inbox", scroll: 0 }]));
    renderSidebar(items);
    expect(litLinks()).toEqual(["Inbox"]);
  });
});
