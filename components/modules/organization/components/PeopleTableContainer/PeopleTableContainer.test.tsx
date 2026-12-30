import * as React from "react";
import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import PeopleTableContainer from "./PeopleTableContainer";
import { peopleBySkillHref } from "@/components/modules/publicProfile/lib";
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
jest.mock("@/components/modules/firstRun/actions", () => ({ updateUserSettingsAction: jest.fn() }));
jest.mock("@/components/modules/firstRun/hooks", () => ({ USER_SETTINGS_QK: ["USER_SETTINGS"], useUserSettings: jest.fn() }));
let savedShown: string[] | null = null;
let settled = true;
const saveShown = jest.fn();
jest.mock("./peopleColumnsPreference", () => ({
  ...jest.requireActual("./peopleColumnsPreference"),
  usePeopleColumnsPreference: () => ({ savedShown, settled, save: saveShown }),
}));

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
  field("attr:skills", "Skills"),
];
jest.mock("@/components/modules/organization/hooks/useUserFields", () => ({
  useUserFields: () => ({ data: fields, isLoading: false, error: null }),
}));
jest.mock("@/components/modules/organization/hooks/useDraftCount", () => ({ useDraftCount: () => ({ data: { count: 0 } }) }));
jest.mock("@/components/modules/publicProfile/hooks", () => ({ useSkillsFieldId: () => "attr:skills" }));
jest.mock("@/components/modules/organization/hooks/usePeopleSearch/usePeopleSearchInfinite", () => ({
  usePeopleSearchInfinite: (params: unknown, enabled: boolean) => (mockSearch(params, enabled), { items: [], isLoading: false, error: null, refetch: jest.fn(), fetchNextPage: jest.fn() }),
}));
const mockSearch = jest.fn();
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
const mockHoldDelete = jest.fn();
const mockViewCounts = jest.fn((_views: unknown) => ({}));
const mutation = (mutate: jest.Mock = jest.fn()) => ({ mutate, isPending: false });
jest.mock("@/components/modules/organization/components/PeopleViews/hooks/usePeopleViews", () => ({
  usePeopleViews: () => ({ data: [teamView] }),
  usePeopleViewCounts: (views: unknown) => mockViewCounts(views),
  usePeopleViewMutations: () => ({
    create: mutation(createView),
    rename: mutation(),
    remove: { hold: mockHoldDelete, isPending: false },
    reorder: mutation(),
  }),
}));
jest.mock("@/components/modules/organization/components/PeopleTable/PeopleGroupedRows", () => ({
  usePeopleGroups: () => ({ groups: [], isLoading: false, error: null, refetch: jest.fn() }),
  PeopleGroupedRows: () => null,
}));

type ViewsDouble = { activeId: string | null; onPick: (id: string) => void; onSave: (name: string) => void; onDelete: (view: PeopleView) => void };
type TopbarDouble = {
  onColumnsChangeAction: (next: { id: string; label: string; checked: boolean }[]) => void;
  grouping: string | null;
  filters: unknown[];
  onGroupingChangeAction: (g: string | null) => void;
  others?: { showing: boolean; onChange: (show: boolean) => void };
};
// The views row, the toolbar and the table are stand-ins: what is under test is the state between them.
jest.mock("@/components/ui/SavedViews", () => ({
  ViewsRow: (props: ViewsDouble) => (
    <div>
      <span data-test="active">{props.activeId ?? "none"}</span>
      <button type="button" onClick={() => props.onPick("v-design")}>open Design</button>
      <button type="button" onClick={() => props.onPick("everyone")}>open Everyone</button>
      <button type="button" onClick={() => props.onSave("Mine")}>save</button>
      <button type="button" onClick={() => props.onDelete(teamView)}>delete Design</button>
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
      <button
        type="button"
        onClick={() =>
          props.onColumnsChangeAction([
            { id: "sys:first_name", label: "Name", checked: true },
            { id: "sys:email", label: "Email", checked: true },
            { id: "sys:job", label: "Job title", checked: false },
          ])
        }
      >
        arrange columns
      </button>
      {props.others ? (
        <button type="button" aria-pressed={props.others.showing} onClick={() => props.others?.onChange(!props.others.showing)}>
          Show joining and inactive
        </button>
      ) : null}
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
  PeopleSelectableContext: jest.requireActual("react").createContext(true),
}));
jest.mock("@/components/modules/organization/components/PeopleTopbar/components/PeopleExport", () => ({ PeopleExport: () => null }));
jest.mock("@/components/modules/organization/components/BulkEdit/BulkEditModal", () => ({ __esModule: true, default: () => null }));
jest.mock("@/components/modules/organization/components/AddPerson", () => ({ AddPersonModal: () => null }));
jest.mock("@/components/modules/documents/components/RequestManyDialog", () => ({ RequestManyDialog: () => null }));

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
  saveShown.mockClear();
  savedShown = null;
  settled = true;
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

  it("counts a view by the filters it opens with, not by one on a field that is gone", async () => {
    const stored = teamView.payload.filters;
    teamView.payload.filters = [...stored, { field: "attr:gone", op: "eq", value: "x" }];
    try {
      await renderPage();
    } finally {
      teamView.payload.filters = stored;
    }
    expect(mockViewCounts).toHaveBeenLastCalledWith([
      { id: "everyone", filters: [] },
      { id: "v-design", filters: stored },
    ]);
  });

  it("goes back to Everyone once the open view's delete is held", async () => {
    mockHoldDelete.mockResolvedValue(true);
    await renderPage();
    const user = userEvent.setup();
    await user.click(screen.getByRole("button", { name: "open Design" }));
    await user.click(screen.getByRole("button", { name: "delete Design" }));

    expect(mockHoldDelete).toHaveBeenCalledWith(teamView);
    expect(screen.getByTestId("active")).toHaveTextContent("everyone");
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

  it("opens a skill on the people who work here, and brings the others on the chip, kept in the address", async () => {
    search = new URLSearchParams(peopleBySkillHref("attr:skills", "figma").split("?")[1]);
    await renderPage();
    const user = userEvent.setup();

    expect(screen.getByTestId("filters")).toHaveTextContent("1");
    expect(mockSearch).toHaveBeenLastCalledWith(expect.objectContaining({ drafts: "WORKING" }), expect.anything());
    const chip = screen.getByRole("button", { name: "Show joining and inactive" });
    expect(chip).toHaveAttribute("aria-pressed", "false");
    await user.click(chip);
    expect(chip).toHaveAttribute("aria-pressed", "true");
    expect(mockSearch).toHaveBeenLastCalledWith(expect.objectContaining({ drafts: null }), expect.anything());
    expect(window.location.search).toContain("all=1");
  });

  it("offers no chip beside a status filter, which says itself who is listed", async () => {
    search = new URLSearchParams(`f=${encodeURIComponent(JSON.stringify([{ field: "sys:status", op: "eq", value: "PROSPECTIVE" }]))}`);
    await renderPage();
    expect(screen.queryByRole("button", { name: "Show joining and inactive" })).not.toBeInTheDocument();
    expect(mockSearch).toHaveBeenLastCalledWith(expect.objectContaining({ drafts: null }), expect.anything());
  });

  it("opens a link to somebody else's view with its state, no pill, and no grouping the reader may not use", async () => {
    search = new URLSearchParams(`view=v-theirs&group=OFFICE&f=${encodeURIComponent(JSON.stringify(teamView.payload.filters))}`);
    await renderPage();

    expect(screen.getByTestId("active")).toHaveTextContent("none");
    expect(screen.getByTestId("filters")).toHaveTextContent("1");
    expect(screen.getByTestId("grouping")).toHaveTextContent("flat");
  });

  it("asks for nobody until a link's filters and words are read, then for exactly those", async () => {
    mockSearch.mockClear();
    const filters = [{ field: "sys:team", op: "in", values: ["t-design"] }];
    search = new URLSearchParams({ f: JSON.stringify(filters), q: "ada" });
    render(<PeopleTableContainer />);
    await waitFor(() => expect(mockSearch).toHaveBeenLastCalledWith(expect.anything(), true));

    const asked = mockSearch.mock.calls.filter(([, enabled]) => enabled).map(([params]) => params);
    for (const params of asked) expect(params).toMatchObject({ q: "ada", filters });
  });

  it("opens with the columns this person arranged, Name first, and keeps a new arrangement in their settings", async () => {
    savedShown = ["sys:first_name", "sys:email", "sys:team"];
    await renderPage();
    expect(screen.getByTestId("columns")).toHaveTextContent(/^sys:first_name,sys:email,sys:team$/);

    await userEvent.setup().click(screen.getByRole("button", { name: "arrange columns" }));
    expect(saveShown).toHaveBeenCalledWith(["sys:first_name", "sys:email"]);
    expect(screen.getByTestId("columns")).toHaveTextContent(/^sys:first_name,sys:email$/);
  });

  it("opens with the saved columns under strict mode, where React may run a state updater twice", async () => {
    savedShown = ["sys:first_name", "sys:email"];
    render(
      <React.StrictMode>
        <PeopleTableContainer />
      </React.StrictMode>,
    );
    await act(async () => undefined);

    expect(screen.getByTestId("columns")).toHaveTextContent(/^sys:first_name,sys:email$/);
    expect(window.location.search).toBe("");
  });

  it("lets a link's columns win over the person's own arrangement", async () => {
    savedShown = ["sys:first_name", "sys:email"];
    search = new URLSearchParams("cols=sys:first_name,sys:team");
    await renderPage();
    expect(screen.getByTestId("columns")).not.toHaveTextContent("sys:email");
  });
});
