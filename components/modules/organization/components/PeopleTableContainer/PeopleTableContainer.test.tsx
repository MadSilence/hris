import * as React from "react";
import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import PeopleTableContainer from "./PeopleTableContainer";
import type { FieldDTO } from "@/models/user/fields";
import type { PeopleView } from "@/models/peopleView";
import { partialMock } from "@/test/types";

let search = new URLSearchParams();
jest.mock("next/navigation", () => ({
  usePathname: () => "/organization/people",
  useSearchParams: () => search,
  useRouter: () => ({ push: jest.fn() }),
}));
jest.mock("@/components/modules/demo", () => ({ useIsDemo: () => false }));
jest.mock("@/components/auth/useAccess", () => ({ useCanAccess: () => true }));
jest.mock("@/components/auth/PermissionGate", () => ({
  PermissionGate: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}));
jest.mock("@/lib/feedback/explainToast", () => ({ explain: jest.fn() }));

const field = (id: string, label: string): FieldDTO =>
  partialMock<FieldDTO>({ id, key: id, label, isSystem: true, configurable: true, viewScopes: ["COMPANY"], sortable: true });
const fields: FieldDTO[] = [
  partialMock<FieldDTO>({ id: "sys:first_name", key: "first_name", label: "First name", isSystem: true, configurable: false, sortable: true }),
  field("sys:job", "Job title"),
  field("sys:department", "Department"),
  field("sys:team", "Team"),
  field("sys:manager", "Manager"),
  field("sys:status", "Status"),
  field("sys:email", "Email"),
  field("sys:two_step", "Two-step login"),
];
jest.mock("@/components/modules/organization/hooks/useUserFields", () => ({
  useUserFields: () => ({ data: fields, isLoading: false, error: null }),
}));
jest.mock("@/components/modules/organization/hooks/useDraftCount", () => ({ useDraftCount: () => ({ data: { count: 0 } }) }));
jest.mock("@/components/modules/publicProfile/hooks", () => ({ useSkillsFieldId: () => null }));
jest.mock("@/components/modules/organization/hooks/usePeopleSearch/usePeopleSearchInfinite", () => ({
  usePeopleSearchInfinite: () => ({ items: [], isLoading: false, error: null, refetch: jest.fn(), fetchNextPage: jest.fn() }),
}));
jest.mock("@/components/modules/organization/hooks/usePeopleSearch/usePeopleSearchCount", () => ({
  usePeopleSearchCount: () => ({ data: undefined }),
}));

const teamView: PeopleView = {
  id: "v-design",
  name: "Design",
  payload: {
    columns: ["sys:first_name", "sys:email", "sys:two_step"],
    filters: [{ field: "sys:team", op: "has_any", values: ["t-design"] }],
    sort: { fieldId: "first_name", dir: "desc" },
    grouping: "TEAM",
  },
};
const createView = jest.fn();
const mutation = (mutate: jest.Mock = jest.fn()) => ({ mutate, isPending: false });
jest.mock("@/components/modules/organization/components/PeopleViews/hooks/usePeopleViews", () => ({
  usePeopleViews: () => ({ data: [teamView] }),
  usePeopleViewCounts: () => ({}),
  usePeopleViewMutations: () => ({
    create: mutation(createView),
    rename: mutation(),
    remove: mutation(),
    reorder: mutation(),
  }),
}));
jest.mock("@/components/modules/organization/components/PeopleTable/PeopleGroupedRows", () => ({
  usePeopleGroups: () => ({ groups: [], isLoading: false, error: null, refetch: jest.fn() }),
  PeopleGroupedRows: () => null,
}));

type ViewsDouble = { activeId: string | null; onPick: (id: string) => void; onSave: (name: string) => void };
type TopbarDouble = { grouping: string | null; filters: unknown[]; onGroupingChangeAction: (g: string | null) => void };
// The views row, the toolbar and the table are stand-ins: what is under test is the state between them.
jest.mock("@/components/ui/SavedViews", () => ({
  ViewsRow: (props: ViewsDouble) => (
    <div>
      <span data-test="active">{props.activeId ?? "none"}</span>
      <button type="button" onClick={() => props.onPick("v-design")}>open Design</button>
      <button type="button" onClick={() => props.onPick("everyone")}>open Everyone</button>
      <button type="button" onClick={() => props.onSave("Mine")}>save</button>
    </div>
  ),
  ShareViewButton: ({ children }: { children: React.ReactNode }) => <div data-test="share">{children}</div>,
  ShareViewPill: ({ name }: { name: string }) => <span data-test="share-view">{name}</span>,
  ShareFilterChips: () => null,
}));
jest.mock("@/components/modules/organization/components/PeopleTopbar/PeopleTopbar", () => ({
  __esModule: true,
  default: (props: TopbarDouble) => (
    <div>
      <span data-test="grouping">{props.grouping ?? "flat"}</span>
      <span data-test="filters">{props.filters.length}</span>
      <button type="button" onClick={() => props.onGroupingChangeAction("DEPARTMENT")}>group by department</button>
    </div>
  ),
}));
jest.mock("@/components/modules/organization/components/PeopleTable/PeopleTable", () => ({
  __esModule: true,
  default: (props: { visibleColumns: { id: string }[] }) => (
    <span data-test="columns">{props.visibleColumns.map((c) => c.id).join(",")}</span>
  ),
  PeopleGrid: (props: { visibleColumns: { id: string }[] }) => (
    <span data-test="columns">{props.visibleColumns.map((c) => c.id).join(",")}</span>
  ),
  PeopleSkeletonRow: () => null,
}));
jest.mock("@/components/modules/organization/components/PeopleTopbar/components/PeopleExport", () => ({ PeopleExport: () => null }));
jest.mock("@/components/modules/organization/components/BulkEdit/BulkEditModal", () => ({ __esModule: true, default: () => null }));
jest.mock("@/components/modules/organization/components/AddPerson", () => ({ AddPersonModal: () => null }));
jest.mock("@/components/modules/signing/components/RequestManyDialog", () => ({ RequestManyDialog: () => null }));

const address = () => new URLSearchParams(window.location.search);

const renderPage = async () => {
  render(<PeopleTableContainer />);
  // The address follows the table after the render that read it.
  await act(async () => undefined);
};

beforeEach(() => {
  search = new URLSearchParams();
  window.history.replaceState(null, "", "/organization/people");
  createView.mockClear();
});

describe("PeopleTableContainer — views, grouping and the address", () => {
  it("opens on Everyone, flat, with the default columns and a clean address", async () => {
    await renderPage();

    expect(screen.getByTestId("active")).toHaveTextContent("everyone");
    expect(screen.getByTestId("grouping")).toHaveTextContent("flat");
    expect(screen.getByTestId("columns")).toHaveTextContent(
      "sys:first_name,sys:job,sys:department,sys:team,sys:manager,sys:status",
    );
    expect(window.location.search).toBe("");
  });

  it("reopens a saved view in the shape it was saved in, and names it in the address", async () => {
    await renderPage();
    await userEvent.setup().click(screen.getByRole("button", { name: "open Design" }));

    expect(screen.getByTestId("active")).toHaveTextContent("v-design");
    expect(screen.getByTestId("grouping")).toHaveTextContent("TEAM");
    expect(screen.getByTestId("filters")).toHaveTextContent("1");
    expect(screen.getByTestId("share-view")).toHaveTextContent("Design");
    expect(address().get("view")).toBe("v-design");
    expect(address().get("group")).toBe("TEAM");
    expect(address().get("sort")).toBe("first_name:desc");
  });

  it("saves what is on screen, the grouping included, as a new view", async () => {
    await renderPage();
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "group by department" }));
    await user.click(screen.getByRole("button", { name: "save" }));

    expect(createView).toHaveBeenCalledWith(
      {
        name: "Mine",
        payload: {
          columns: ["sys:first_name", "sys:job", "sys:department", "sys:team", "sys:manager", "sys:status"],
          filters: [],
          sort: { fieldId: "first_name", dir: "asc" },
          grouping: "DEPARTMENT",
        },
      },
      expect.anything(),
    );
  });

  it("never shows two-step sign-in as a column, not even from a view saved with it", async () => {
    await renderPage();
    await userEvent.setup().click(screen.getByRole("button", { name: "open Design" }));

    expect(screen.getByTestId("columns")).toHaveTextContent(/^sys:first_name,sys:email$/);
  });

  it("opens a link to somebody else's view with its state, no pill, and no grouping the reader may not use", async () => {
    search = new URLSearchParams(`view=v-theirs&group=OFFICE&f=${encodeURIComponent(JSON.stringify(teamView.payload.filters))}`);
    await renderPage();

    expect(screen.getByTestId("active")).toHaveTextContent("none");
    expect(screen.getByTestId("filters")).toHaveTextContent("1");
    expect(screen.getByTestId("grouping")).toHaveTextContent("flat");
  });
});
