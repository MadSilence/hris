import * as React from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { aTemplateSummary } from "@/test/fixtures/lifecycleProcess";
import { ActionStatus } from "@/components/models/ActionStatus";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import type { TemplateSummary } from "@/models/lifecycle";
import { TemplatesTab } from "./TemplatesTab";
import { templateMenu } from "./TemplateCard";
import { templateSpan } from "./templateWords";

jest.mock("@/lib/feedback/holdWithUndo", () => ({ holdWithUndo: jest.fn().mockResolvedValue(true) }));
const push = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ push, replace: jest.fn() }), useSearchParams: () => new URLSearchParams(window.location.search) }));
jest.mock("@/components/auth/useAccess", () => ({ useCanAccess: () => true }));
jest.mock("@/components/modules/lifecycle/hooks", () => ({ useInvalidateLifecycle: () => jest.fn() }));

const duplicate = jest.fn();
jest.mock("@/components/modules/lifecycle/actions/lifecycleActions", () => ({
  deleteTemplateAction: jest.fn(),
  duplicateTemplateAction: (id: string) => duplicate(id),
  unarchiveTemplateAction: jest.fn(),
}));
const showSuccess = jest.fn();
jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: (m: string) => showSuccess(m), showActionError: jest.fn() }));

const used = aTemplateSummary({ id: "used", name: "Onboarding essentials", ongoingCount: 2, deletable: false });
const unused = aTemplateSummary({ id: "fresh", name: "Engineer onboarding", ongoingCount: 0, finishedCount: 0, deletable: true });
const query = (data: TemplateSummary[]) => ({ data, isLoading: false, error: null, refetch: jest.fn() });

// The menus render inline: what matters is which items a card offers and what they do.
jest.mock("@/components/desact/dropdown-menu", () => ({
  DropdownMenu: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
  DropdownMenuTrigger: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  DropdownMenuContent: ({ children }: { children: React.ReactNode }) => <div role="menu">{children}</div>,
  DropdownMenuItem: ({ children, onClick }: { children: React.ReactNode; onClick?: () => void }) => (
    <button type="button" role="menuitem" onClick={onClick}>{children}</button>
  ),
  DropdownMenuSeparator: () => <hr />,
}));

const openMenuOf = (name: string) => {
  const card = screen.getByText(name).closest("[data-test='template-card']") as HTMLElement;
  return within(card).getByRole("menu");
};

beforeEach(() => {
  window.history.replaceState(null, "", "/processes?tab=templates");
  push.mockReset();
  duplicate.mockReset();
  showSuccess.mockReset();
});

describe("the template menu", () => {
  it("offers Delete only on a template no process ever used", () => {
    const can = { edit: true, manage: true };
    expect(templateMenu({ archivedAt: null, deletable: false }, can)).toEqual(["edit", "duplicate", "archive"]);
    expect(templateMenu({ archivedAt: null, deletable: true }, can)).toEqual(["edit", "duplicate", "archive", "delete"]);
    expect(templateMenu({ archivedAt: "2026-11-02", deletable: false }, can)).toEqual(["unarchive", "duplicate"]);
    // A reader who may only edit gets two items; one who may do nothing gets no menu at all.
    expect(templateMenu({ archivedAt: "2026-11-02", deletable: true }, { edit: false, manage: false })).toEqual([]);
  });

  it("shows the used template's menu without Delete, and the unused one's with it", () => {
    render(<TemplatesTab templates={query([used, unused])} />);

    const usedMenu = openMenuOf("Onboarding essentials");
    expect(within(usedMenu).getAllByRole("menuitem").map((item) => item.textContent)).toEqual(["Edit", "Duplicate", "Archive"]);

    const unusedMenu = openMenuOf("Engineer onboarding");
    expect(within(unusedMenu).getAllByRole("menuitem").map((item) => item.textContent)).toEqual(["Edit", "Duplicate", "Archive", "Delete"]);
  });

  it("archives at once, with Undo", () => {
    render(<TemplatesTab templates={query([used])} />);
    fireEvent.click(within(openMenuOf("Onboarding essentials")).getByRole("menuitem", { name: "Archive" }));

    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    expect(holdWithUndo).toHaveBeenCalledWith(
      expect.objectContaining({ kind: "PROCESS_TEMPLATE_ARCHIVE", targetId: "used", message: "Onboarding essentials archived" }),
    );
  });

  it("Delete asks first", () => {
    render(<TemplatesTab templates={query([unused])} />);
    fireEvent.click(within(openMenuOf("Engineer onboarding")).getByRole("menuitem", { name: "Delete" }));

    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
  });

  it("asks before duplicating, then opens the copy in the editor with a toast", async () => {
    duplicate.mockResolvedValue({ status: ActionStatus.SUCCESS, data: { id: "copy" } });
    render(<TemplatesTab templates={query([used])} />);
    await act(async () => {
      fireEvent.click(within(openMenuOf("Onboarding essentials")).getByRole("menuitem", { name: "Duplicate" }));
    });
    expect(duplicate).not.toHaveBeenCalled();
    await act(async () => {
      fireEvent.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "Duplicate" }));
    });

    expect(duplicate).toHaveBeenCalledWith("used");
    expect(showSuccess).toHaveBeenCalledWith("Template duplicated");
    expect(push).toHaveBeenCalledWith("/processes/templates/copy");
  });

  it("shows only the archived ones behind Archived, with Unarchive first", () => {
    render(<TemplatesTab templates={query([used, aTemplateSummary({ id: "old", name: "Onboarding 2025", archivedAt: "2026-11-02T10:00:00Z", ongoingCount: 0, finishedCount: 9 })])} />);
    fireEvent.click(screen.getByRole("button", { name: /Archived/ }));

    expect(screen.queryByText("Onboarding essentials")).not.toBeInTheDocument();
    expect(screen.getByText("Used in 9 finished")).toBeInTheDocument();
    expect(within(openMenuOf("Onboarding 2025")).getAllByRole("menuitem").map((item) => item.textContent)).toEqual(["Unarchive", "Duplicate"]);
    expect(window.location.search).toBe("?tab=templates&view=archived");
  });

  it("opens on the archived ones from a link, also when the list arrives after the page", () => {
    window.history.replaceState(null, "", "/processes?tab=templates&view=archived");
    const loading = { data: undefined, isLoading: true, error: null, refetch: jest.fn() };
    const { rerender } = render(<TemplatesTab templates={loading} />);
    rerender(<TemplatesTab templates={query([used, aTemplateSummary({ id: "old", name: "Onboarding 2025", archivedAt: "2026-11-02T10:00:00Z" })])} />);

    expect(screen.getByText("Onboarding 2025")).toBeInTheDocument();
    expect(screen.queryByText("Onboarding essentials")).not.toBeInTheDocument();
  });

  it("leaves an archive with nothing in it", () => {
    window.history.replaceState(null, "", "/processes?tab=templates&view=archived");
    render(<TemplatesTab templates={query([used])} />);

    expect(screen.getByText("Onboarding essentials")).toBeInTheDocument();
    expect(window.location.search).toBe("?tab=templates");
  });
});

describe("a template's span", () => {
  it("reads an onboarding from its first task to its last, and an offboarding back from the last day", () => {
    expect(templateSpan("ONBOARDING", [-10, 0, 30])).toEqual({ key: "spanBefore", count: 10, unit: "day", to: 30 });
    expect(templateSpan("ONBOARDING", [-7, null, 90])).toEqual({ key: "spanBefore", count: 1, unit: "week", to: 90 });
    expect(templateSpan("ONBOARDING", [0, 60])).toEqual({ key: "spanFromStart", to: 60 });
    expect(templateSpan("OFFBOARDING", [-14, 0])).toEqual({ key: "spanBeforeLastDay", count: 2, unit: "week" });
    expect(templateSpan("OFFBOARDING", [-30, -1])).toEqual({ key: "spanBeforeLastDay", count: 1, unit: "month" });
    expect(templateSpan("OFFBOARDING", [-5, 0])).toEqual({ key: "spanLastWeek" });
    expect(templateSpan("ONBOARDING", [null])).toBeNull();
  });
});
