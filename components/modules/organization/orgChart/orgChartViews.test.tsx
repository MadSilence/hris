import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ActionStatus } from "@/components/models/ActionStatus";
import type { EffectiveAccess } from "@/models/access";
import type { OrgChartUnit } from "@/models/orgChart/OrgChartUnit";
import type { OrgChartUser } from "@/models/orgChart/OrgChartUser";
import { partialMock } from "@/test/types";
import OrgChartContainer from "./OrgChartContainer";

type Held = {
  kind: string;
  targetId: string;
  payload: unknown;
  message: string;
  invalidate: () => unknown;
  onUndone: () => void;
  onSettled: () => void;
};

const mockAnswers = new Map<string, () => Promise<unknown>>();
const mockAsked: string[] = [];
let mockMe: string | null = "dan";
let mockAccess: EffectiveAccess | null = null;
const mockHold = jest.fn<Promise<boolean>, [Held]>();
const mockMoveDepartment = jest.fn();
const mockDraw = jest.fn();
const mockSave = jest.fn();
const mockShowError = jest.fn();
const mockShowSuccess = jest.fn();
const mockAddress = { search: "", listeners: new Set<() => void>(), replaced: [] as string[] };

const mockGo = (href: string) => {
  mockAddress.search = href.split("?")[1] ?? "";
  mockAddress.listeners.forEach((listener) => listener());
};

jest.mock("next/navigation", () => {
  const { useMemo, useSyncExternalStore } = jest.requireActual<typeof import("react")>("react");
  const router = {
    replace: (href: string) => {
      mockAddress.replaced.push(href);
      mockGo(href);
    },
  };
  return {
    useRouter: () => router,
    usePathname: () => "/organization/chart",
    useSearchParams: () => {
      const search = useSyncExternalStore(
        (listener: () => void) => {
          mockAddress.listeners.add(listener);
          return () => mockAddress.listeners.delete(listener);
        },
        () => mockAddress.search,
      );
      return useMemo(() => new URLSearchParams(search), [search]);
    },
  };
});
jest.mock("@/components/layout/AppFrame/AppFrameContext", () => ({ useAppFrame: () => undefined }));
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({
  useCurrentUser: () => ({ userId: mockMe }),
  useOptionalCurrentUserId: () => mockMe,
}));
jest.mock("@/components/providers/CompanyDataProvider/CompanyDataProvider", () => {
  const company = { name: "Acme", companyLogo: null };
  return { useCompanyData: () => ({ company }) };
});
jest.mock("@/components/providers/AppDataProvider/AppDataProvider", () => {
  const internalApiClient = {
    get: (url: string) => {
      mockAsked.push(url);
      return (mockAnswers.get(url) ?? (() => Promise.reject(new Error(`Nothing answers ${url}`))))();
    },
  };
  return { useAppDataContext: () => ({ internalApiClient }) };
});
jest.mock("@/components/auth/useAccess", () => ({
  useAccess: () => ({ access: mockAccess, loading: false, unavailable: false, error: null }),
}));
jest.mock("@/components/modules/organization/components/AddPerson", () => ({
  AddPersonModal: ({ open }: { open: boolean }) => (open ? <div role="dialog" aria-label="Add person" /> : null),
}));
jest.mock("@/lib/feedback/holdWithUndo", () => ({ holdWithUndo: (args: Held) => mockHold(args) }));
jest.mock("@/components/modules/settings/modules/departments/actions/moveDepartmentAction", () => ({
  moveDepartmentAction: (...args: unknown[]) => mockMoveDepartment(...args),
}));
jest.mock("@/components/modules/organization/orgChart/utils/chartImage", () => ({
  drawChartImage: (scene: unknown) => mockDraw(scene),
}));
jest.mock("@/lib/saveBlob", () => ({ saveBlob: (...args: unknown[]) => mockSave(...args) }));
jest.mock("@/lib/errors/errorToast", () => ({
  ...jest.requireActual<typeof import("@/lib/errors/errorToast")>("@/lib/errors/errorToast"),
  showError: (error: unknown) => mockShowError(error),
  showSuccess: (message: string) => mockShowSuccess(message),
}));

const PEOPLE = "/users/org-chart";
const TEAMS = "/users/org-chart/units?type=TEAM";
const DEPARTMENTS = "/users/org-chart/units?type=DEPARTMENT";

const person = (id: string, name: string, managerId: string | null, over: Partial<OrgChartUser> = {}): OrgChartUser => ({
  id,
  managerId,
  managerHidden: false,
  firstName: name.split(" ")[0],
  lastName: name.split(" ")[1],
  email: `${id}@example.com`,
  avatarUrl: null,
  status: "ACTIVE",
  jobName: `${name.split(" ")[0]}'s job`,
  department: null,
  teams: [],
  office: null,
  legalEntity: null,
  startDate: null,
  canChangeManager: true,
  ...over,
});

const design = { id: "design", name: "Design" };
const sales = { id: "sales", name: "Sales" };

/** Ada › Ben › Cara, Dan; Ada › Eve. Gus's manager is hidden from the reader; Finn has none. */
const PEOPLE_LIST: OrgChartUser[] = [
  person("ada", "Ada Top", null),
  person("ben", "Ben Lead", "ada", { department: design }),
  person("cara", "Cara Low", "ben", { department: design }),
  person("dan", "Dan Low", "ben", { department: design }),
  person("eve", "Eve Mid", "ada", { department: sales }),
  person("finn", "Finn Alone", null),
  person("gus", "Gus Veiled", null, { managerHidden: true }),
];

const unit = (id: string, name: string, parentId: string | null, people: string[], over: Partial<OrgChartUnit> = {}): OrgChartUnit => ({
  id,
  name,
  parentId,
  lead: null,
  leadHidden: false,
  peopleCount: people.length,
  totalPeople: people.length,
  people,
  ...over,
});

/** Product › Design › Brand; Sales. */
const DEPARTMENT_LIST: OrgChartUnit[] = [
  unit("product", "Product", null, ["ada", "ben", "cara", "dan", "eve", "gus"], { lead: { id: "ada", name: "Ada Top", avatarUrl: null } }),
  unit("design", "Design", "product", ["ben", "cara", "dan"]),
  unit("brand", "Brand", "design", ["dan"]),
  unit("sales", "Sales", null, ["finn"], { leadHidden: true }),
];

const TEAM_LIST: OrgChartUnit[] = [
  unit("squad", "Squad", null, ["cara", "eve"]),
  unit("atlas", "Atlas", null, ["ben", "cara"]),
  unit("ghosts", "Ghosts", null, []),
];

const access = (permissions: EffectiveAccess["permissions"] = {}) =>
  partialMock<EffectiveAccess>({ systemOwner: false, admin: false, permissions });
const EDITS_DEPARTMENTS = access({ "ORG.DEPARTMENT": { VIEW: ["COMPANY"], EDIT: ["COMPANY"] } });

const answer = (url: string, value: unknown) => mockAnswers.set(url, () => Promise.resolve(value));

const CANVAS = { w: 1200, h: 800 };
const sizeOf = { clientWidth: CANVAS.w, clientHeight: CANVAS.h };

beforeEach(() => {
  mockAnswers.clear();
  mockAsked.length = 0;
  mockAddress.search = "";
  mockAddress.listeners.clear();
  mockAddress.replaced.length = 0;
  mockMe = "dan";
  mockAccess = access();
  mockHold.mockResolvedValue(true);
  mockMoveDepartment.mockResolvedValue({ status: ActionStatus.SUCCESS });
  answer(PEOPLE, PEOPLE_LIST);
  answer(TEAMS, TEAM_LIST);
  answer(DEPARTMENTS, DEPARTMENT_LIST);
  for (const [side, value] of Object.entries(sizeOf)) {
    Object.defineProperty(HTMLElement.prototype, side, { configurable: true, get: () => value });
  }
});

afterEach(() => {
  for (const side of Object.keys(sizeOf)) delete (HTMLElement.prototype as unknown as Record<string, unknown>)[side];
  jest.useRealTimers();
});

const show = (search = "") => {
  mockAddress.search = search;
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <QueryClientProvider client={client}>
      <OrgChartContainer />
    </QueryClientProvider>,
  );
  return client;
};

const canvas = () => screen.getByRole("application", { name: "Org chart" });
const card = (id: string) => canvas().querySelector<HTMLElement>(`[data-card-id="${id}"]`);
const cards = () => [...canvas().querySelectorAll<HTMLElement>("[data-card-id]")].map((el) => el.dataset.cardId).sort();
const pick = (id: string) => fireEvent.click(card(id)!.firstElementChild!);
const isOpenCard = (id: string) => card(id)?.querySelector("[data-canvas-card]") != null;
const pill = (id: string) => card(id)!.querySelector<HTMLElement>("[aria-expanded]");
const tool = (name: string) => screen.queryByRole("button", { name });
const press = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
const world = () => canvas().querySelector<HTMLElement>(".origin-top-left")!;
const view = () => {
  const [, x, y, k] = /translate\((.+)px, (.+)px\) scale\((.+)\)/.exec(world().style.transform)!.map(Number);
  return { x, y, k };
};
/** The middle of a card, in pixels of the canvas. */
const middle = (id: string) => {
  const { x, y, k } = view();
  const { left, top, width } = card(id)!.style;
  return { x: x + (parseFloat(left) + parseFloat(width) / 2) * k, y: y + (parseFloat(top) + 60) * k };
};
const highlightedLines = () => canvas().querySelectorAll("path.stroke-accent").length;
const isLit = (id: string) => /\bborder-2 border-accent\b/.test(card(id)!.firstElementChild!.className);
const isFaded = (id: string) => card(id)!.classList.contains("opacity-40");

const ready = (id: string) => waitFor(() => expect(card(id)).not.toBeNull());
const showPeople = async (search = "") => {
  const client = show(search);
  await ready("ada");
  return client;
};
const showDepartments = async (search = "") => {
  const client = show(`view=departments${search}`);
  await ready("company");
  return client;
};

type At = { x: number; y: number };
const pointer = (type: string, target: Element, at: At, moved: At = { x: 0, y: 0 }) => {
  const event = new MouseEvent(type, { bubbles: true, cancelable: true, button: 0, buttons: 1, clientX: at.x, clientY: at.y });
  Object.defineProperties(event, { pointerId: { value: 1 }, movementX: { value: moved.x }, movementY: { value: moved.y } });
  fireEvent(target, event);
};
const carry = (id: string, to: At) => {
  const from = middle(id);
  pointer("pointerdown", card(id)!.firstElementChild!, from);
  pointer("pointermove", canvas(), { x: from.x + 10, y: from.y });
  pointer("pointermove", canvas(), to);
};
const drop = async () => {
  pointer("pointerup", canvas(), { x: 0, y: 0 });
  await act(async () => undefined);
};
const dropPlace = () => canvas().querySelector<HTMLElement>("[data-drop-place]");
/** Puts the drop place somewhere on the screen, as the browser would. */
const placeAt = (box: { left: number; top: number; right: number; bottom: number }) => {
  const rect = jest.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (this: HTMLElement) {
    return partialMock<DOMRect>(this.hasAttribute("data-drop-place") ? box : { left: 0, top: 0, right: 0, bottom: 0, width: 0, height: 0 });
  });
  return () => rect.mockRestore();
};

const openMenu = (name: string) => {
  const trigger = screen.getByRole("button", { name });
  act(() => trigger.focus());
  fireEvent.keyDown(trigger, { key: "Enter" });
};

describe("the chart by people", () => {
  it("opens on the top person and the level under them, everybody below folded", async () => {
    await showPeople();
    expect(cards()).toEqual(["ada", "ben", "eve", "finn", "gus"]);
    expect(view().k).toBe(1);
    expect(middle("ada")).toEqual({ x: CANVAS.w / 2, y: 88 + 60 });
    expect(mockAsked.sort()).toEqual([PEOPLE, TEAMS]);
  });

  it("keeps in the No manager group only somebody known to have none", async () => {
    await showPeople();
    expect(screen.getByText("No manager · 1")).toBeInTheDocument();
    expect(parseFloat(card("finn")!.style.left)).toBeGreaterThan(parseFloat(card("gus")!.style.left));
  });

  it("draws no group when everybody has a manager", async () => {
    answer(PEOPLE, PEOPLE_LIST.filter((one) => one.id !== "finn"));
    await showPeople();
    expect(screen.queryByText(/^No manager/)).toBeNull();
  });

  it("counts the whole branch on a folded card, and opens and closes it", async () => {
    await showPeople();
    expect(pill("ada")).toHaveAccessibleName("Collapse");
    expect(pill("ben")).toHaveAccessibleName("Open the branch of 2 people");
    expect(pill("eve")).toBeNull();

    fireEvent.click(pill("ben")!);
    expect(cards()).toEqual(["ada", "ben", "cara", "dan", "eve", "finn", "gus"]);
    expect(pill("ben")).toHaveAttribute("aria-expanded", "true");
    expect(isOpenCard("ben")).toBe(false);

    fireEvent.click(pill("ada")!);
    expect(cards()).toEqual(["ada", "finn", "gus"]);
    expect(pill("ada")).toHaveAccessibleName("Open the branch of 4 people");
    // What was open inside a folded branch is still open when the branch opens again.
    fireEvent.click(pill("ada")!);
    expect(card("cara")).not.toBeNull();
  });

  it("opens a person's card with their manager and their reports, and lights the way up from them", async () => {
    await showPeople();
    fireEvent.click(pill("ben")!);
    pick("cara");
    const open = within(card("cara")!);
    expect(isOpenCard("cara")).toBe(true);
    expect(open.getByText("Ben Lead")).toBeInTheDocument();
    expect(open.getByText("No one")).toBeInTheDocument();
    expect(open.getByRole("link", { name: /Open profile/ })).toHaveAttribute("href", "/organization/people/cara/personal");
    expect(highlightedLines()).toBe(2);

    pick("ben");
    expect(isOpenCard("cara")).toBe(false);
    expect(within(card("ben")!).getByText("2 people")).toBeInTheDocument();
    expect(highlightedLines()).toBe(1);
  });

  it("closes the open card by its cross, by Escape and by a press on the empty canvas", async () => {
    await showPeople();
    pick("eve");
    fireEvent.click(within(card("eve")!).getByRole("button", { name: "Close" }));
    expect(isOpenCard("eve")).toBe(false);

    pick("eve");
    fireEvent.keyDown(window, { key: "Escape" });
    expect(isOpenCard("eve")).toBe(false);

    pick("eve");
    pointer("pointerdown", canvas(), { x: 5, y: 700 });
    pointer("pointerup", canvas(), { x: 5, y: 700 });
    expect(isOpenCard("eve")).toBe(false);
  });

  it("marks the reader's own card", async () => {
    mockMe = "eve";
    await showPeople();
    expect(within(card("eve")!).getByText("You")).toBeInTheDocument();
    expect(within(card("ben")!).queryByText("You")).toBeNull();
  });

  describe("finding", () => {
    it("Find me opens the way to the reader, opens their card and centres it at 100 %", async () => {
      await showPeople();
      press("Zoom out");
      press("Find me");
      expect(isOpenCard("dan")).toBe(true);
      await waitFor(() => expect(view().k).toBe(1));
      expect(middle("dan").x).toBeCloseTo(CANVAS.w / 2);
    });

    it("offers no Find me to a reader who is not on the chart", async () => {
      mockMe = "somebody";
      await showPeople();
      expect(tool("Find me")).toBeNull();
      expect(tool("Fit to screen")).not.toBeNull();
    });

    it("opens on the person in the address", async () => {
      await showPeople("person=cara");
      expect(isOpenCard("cara")).toBe(true);
      expect(middle("cara").x).toBeCloseTo(CANVAS.w / 2);
    });

    it("goes to somebody else when the address names them, and stays when the name leaves it", async () => {
      await showPeople("person=cara");
      act(() => mockGo("/organization/chart?person=eve"));
      expect(isOpenCard("eve")).toBe(true);
      expect(isOpenCard("cara")).toBe(false);
      const before = view();
      act(() => mockGo("/organization/chart"));
      expect(isOpenCard("eve")).toBe(true);
      expect(view()).toEqual(before);
    });

    it("opens as usual when nobody on the chart is the one in the address", async () => {
      await showPeople("person=stranger");
      expect(cards()).toEqual(["ada", "ben", "eve", "finn", "gus"]);
    });

    it("Fit to screen folds back to two levels and closes the card", async () => {
      await showPeople("person=cara");
      press("Fit to screen");
      expect(cards()).toEqual(["ada", "ben", "eve", "finn", "gus"]);
      expect(isOpenCard("cara")).toBe(false);
    });
  });

  describe("a team", () => {
    it("lights the team in the address, opens to its people, fades the rest and says who they are", async () => {
      await showPeople("team=squad");
      await ready("cara");
      expect(["cara", "eve"].map(isLit)).toEqual([true, true]);
      expect(isLit("ben")).toBe(false);
      expect(["ada", "ben", "dan"].map(isFaded)).toEqual([true, true, true]);
      expect(isFaded("cara")).toBe(false);
      expect(screen.getByText(/2 people from 2 departments/)).toHaveTextContent("Squad");
    });

    it("opens only to where a team begins", async () => {
      await showPeople("team=atlas");
      await waitFor(() => expect(isLit("ben")).toBe(true));
      expect(card("cara")).toBeNull();
    });

    it("leaves a branch folded by the reader folded", async () => {
      await showPeople("team=squad");
      await ready("cara");
      fireEvent.click(pill("ben")!);
      expect(card("cara")).toBeNull();
    });

    it("offers the teams with somebody to see, by name, and writes the pick into the address", async () => {
      await showPeople("person=eve");
      fireEvent.click(await screen.findByRole("button", { name: "Show a team" }));
      const offered = screen.getAllByRole("option").map((one) => one.textContent);
      expect(offered).toEqual(["Atlas2", "Squad2"]);
      fireEvent.click(screen.getByRole("option", { name: /Squad/ }));
      expect(mockAddress.replaced).toEqual(["/organization/chart?person=eve&team=squad"]);
      expect(isLit("cara")).toBe(true);

      press("Stop showing the team");
      expect(mockAddress.replaced[1]).toBe("/organization/chart?person=eve");
      expect(isFaded("ada")).toBe(false);
    });

    it("offers nothing where there is no team to show", async () => {
      answer(TEAMS, [TEAM_LIST[2]]);
      await showPeople("team=ghosts");
      await waitFor(() => expect(mockAsked).toContain(TEAMS));
      expect(tool("Show a team")).toBeNull();
      expect(isFaded("ada")).toBe(false);
    });
  });

  describe("changing a manager", () => {
    const search = () => screen.getByPlaceholderText("Search people");
    const startChange = (id: string) => {
      pick(id);
      fireEvent.click(within(card(id)!).getByRole("button", { name: "Change" }));
    };

    it("offers everybody but the person and their branch, by name", async () => {
      await showPeople();
      startChange("ben");
      expect(screen.getAllByRole("option").map((one) => one.textContent)).toEqual([
        expect.stringContaining("Ada Top"),
        expect.stringContaining("Eve Mid"),
        expect.stringContaining("Finn Alone"),
        expect.stringContaining("Gus Veiled"),
      ]);
    });

    it("holds the change with Undo and draws it at once", async () => {
      await showPeople();
      startChange("ben");
      fireEvent.click(screen.getByRole("option", { name: /Eve Mid/ }));
      await waitFor(() => expect(within(card("ben")!).getByText("Eve Mid")).toBeInTheDocument());
      expect(mockHold).toHaveBeenCalledWith(
        expect.objectContaining({ kind: "USER_MANAGER_CHANGE", targetId: "ben", payload: { managerId: "eve" }, message: "Manager changed" }),
      );
      expect(pill("eve")).toHaveAttribute("aria-expanded", "true");
    });

    it("draws the old manager again after Undo", async () => {
      await showPeople();
      startChange("ben");
      fireEvent.click(screen.getByRole("option", { name: /Eve Mid/ }));
      await waitFor(() => expect(pill("eve")).not.toBeNull());
      act(() => mockHold.mock.calls[0][0].onUndone());
      expect(pill("eve")).toBeNull();
      expect(within(card("ben")!).getByText("Ada Top")).toBeInTheDocument();
    });

    it("draws what the server says once its answer holds the change", async () => {
      const client = await showPeople();
      startChange("ben");
      fireEvent.click(screen.getByRole("option", { name: /Eve Mid/ }));
      await waitFor(() => expect(pill("eve")).not.toBeNull());
      answer(PEOPLE, PEOPLE_LIST.map((one) => (one.id === "ben" ? { ...one, managerId: "eve", jobName: "Read again" } : one)));
      await act(async () => void (await mockHold.mock.calls[0][0].invalidate()));
      await screen.findByText("Read again");
      expect(within(card("ben")!).getByText("Eve Mid")).toBeInTheDocument();
      // The next answer is drawn as it is: the held change is forgotten.
      answer(PEOPLE, PEOPLE_LIST);
      await act(async () => void (await client.invalidateQueries()));
      await waitFor(() => expect(pill("eve")).toBeNull());
    });

    it("changes nothing when the server refuses to hold it", async () => {
      mockHold.mockResolvedValue(false);
      await showPeople();
      startChange("ben");
      fireEvent.click(screen.getByRole("option", { name: /Eve Mid/ }));
      await act(async () => undefined);
      expect(within(card("ben")!).getByText("Ada Top")).toBeInTheDocument();
      expect(pill("eve")).toBeNull();
    });

    it("Escape in the search leaves the search and keeps the card", async () => {
      await showPeople();
      startChange("eve");
      fireEvent.keyDown(search(), { key: "Escape" });
      expect(screen.queryByPlaceholderText("Search people")).toBeNull();
      expect(isOpenCard("eve")).toBe(true);
    });

    it("offers neither Change nor the editing tool to a reader who may move nobody", async () => {
      answer(PEOPLE, PEOPLE_LIST.map((one) => ({ ...one, canChangeManager: false })));
      mockAccess = EDITS_DEPARTMENTS;
      await showPeople();
      expect(tool("Edit reporting lines")).toBeNull();
      pick("eve");
      expect(within(card("eve")!).queryByRole("button", { name: "Change" })).toBeNull();
    });
  });

  describe("editing by hand", () => {
    const edit = async () => {
      await showPeople();
      press("Edit reporting lines");
    };

    it("says it is on, and Done ends it", async () => {
      await edit();
      expect(screen.getByText("Drag a person onto their new manager.")).toBeInTheDocument();
      expect(tool("Edit reporting lines")).toHaveAttribute("aria-pressed", "true");
      press("Done");
      expect(screen.queryByText("Drag a person onto their new manager.")).toBeNull();
      expect(tool("Edit reporting lines")).toHaveAttribute("aria-pressed", "false");
    });

    it("moves a person dropped on somebody", async () => {
      await edit();
      carry("ben", middle("eve"));
      expect(dropPlace()).toHaveTextContent("Drop here to remove the manager");
      expect(canvas().className).toContain("cursor-grabbing");
      await drop();
      expect(mockHold).toHaveBeenCalledWith(expect.objectContaining({ targetId: "ben", payload: { managerId: "eve" } }));
      expect(dropPlace()).toBeNull();
    });

    it("refuses a drop on the manager they have and on somebody under them", async () => {
      await edit();
      carry("ben", middle("ada"));
      expect(canvas().className).toContain("cursor-not-allowed");
      await drop();
      fireEvent.click(pill("ben")!);
      carry("ben", middle("cara"));
      expect(canvas().className).toContain("cursor-not-allowed");
      await drop();
      expect(mockHold).not.toHaveBeenCalled();
    });

    it("removes the manager of somebody dropped on the No manager group or on the drop place", async () => {
      await edit();
      carry("eve", { x: middle("finn").x + 125, y: middle("finn").y });
      await drop();
      expect(mockHold).toHaveBeenLastCalledWith(
        expect.objectContaining({ targetId: "eve", payload: { managerId: null }, message: "Eve Mid has no manager now" }),
      );
      act(() => mockHold.mock.calls[0][0].onUndone());

      const restore = placeAt({ left: 500, top: 700, right: 700, bottom: 760 });
      carry("ben", { x: 600, y: 730 });
      expect(dropPlace()).toHaveAttribute("data-over");
      await drop();
      restore();
      expect(mockHold).toHaveBeenLastCalledWith(expect.objectContaining({ targetId: "ben", payload: { managerId: null } }));
    });

    it("has no manager to remove from somebody who has none", async () => {
      await edit();
      const restore = placeAt({ left: 500, top: 700, right: 700, bottom: 760 });
      carry("finn", { x: 600, y: 730 });
      expect(dropPlace()).not.toHaveAttribute("data-over");
      await drop();
      restore();
      expect(mockHold).not.toHaveBeenCalled();
    });

    it("Escape puts the carried card back", async () => {
      await edit();
      carry("ben", middle("eve"));
      fireEvent.keyDown(window, { key: "Escape" });
      expect(dropPlace()).toBeNull();
      await drop();
      expect(mockHold).not.toHaveBeenCalled();
    });

    it("carries nobody while editing is off, or whom the reader may not move: the canvas moves instead", async () => {
      answer(PEOPLE, PEOPLE_LIST.map((one) => (one.id === "ben" ? { ...one, canChangeManager: false } : one)));
      await showPeople();
      const before = view();
      const pull = (id: string) => {
        const from = middle(id);
        pointer("pointerdown", card(id)!.firstElementChild!, from);
        pointer("pointermove", canvas(), { x: from.x + 30, y: from.y }, { x: 30, y: 0 });
        expect(dropPlace()).toBeNull();
        pointer("pointerup", canvas(), from);
      };
      pull("eve");
      expect(view()).toEqual({ ...before, x: before.x + 30 });
      press("Edit reporting lines");
      pull("ben");
      expect(view()).toEqual({ ...before, x: before.x + 60 });
    });
  });
});

describe("the chart by departments", () => {
  it("stands the company over its departments, each with its people and its lead", async () => {
    await showDepartments();
    expect(cards()).toEqual(["company", "product", "sales"]);
    expect(within(card("company")!).getByText("7 people")).toBeInTheDocument();
    expect(within(card("product")!).getByText("Department · 6 people")).toBeInTheDocument();
    expect(within(card("product")!).getByText("Ada Top")).toBeInTheDocument();
    expect(within(card("sales")!).queryByText("No lead")).toBeNull();
    expect(mockAsked.sort()).toEqual([PEOPLE, DEPARTMENTS]);
  });

  it("has neither the No manager group, nor teams, nor Find me", async () => {
    await showDepartments("&team=squad&person=cara");
    expect(screen.queryByText(/^No manager/)).toBeNull();
    expect(tool("Show a team")).toBeNull();
    expect(tool("Find me")).toBeNull();
    expect(cards()).toEqual(["company", "product", "sales"]);
  });

  it("counts on a folded card the departments right under it, and opens and closes them", async () => {
    await showDepartments();
    expect(pill("company")).toHaveAccessibleName("Collapse");
    expect(pill("product")).toHaveAccessibleName("Open 1 department inside");
    fireEvent.click(pill("product")!);
    expect(within(card("design")!).getByText("No lead")).toBeInTheDocument();
    expect(card("brand")).toBeNull();
    fireEvent.click(pill("product")!);
    expect(card("design")).toBeNull();
  });

  it("stands a department at the top when the one above it is not in the answer", async () => {
    answer(DEPARTMENTS, DEPARTMENT_LIST.filter((one) => one.id !== "product"));
    await showDepartments();
    expect(cards()).toEqual(["company", "design", "sales"]);
  });

  it("opens a department's card: what it is part of, what is inside and its first five people", async () => {
    await showDepartments();
    pick("product");
    const open = within(card("product")!);
    expect(open.getByText("Acme")).toBeInTheDocument();
    expect(open.getByText("Design")).toBeInTheDocument();
    expect(open.getAllByRole("link").map((one) => one.textContent)).toEqual([
      "Ada Top",
      ...["Ada Top", "Ben Lead", "Cara Low", "Dan Low", "Eve Mid"].map((name) => expect.stringContaining(name)),
      "See all 6",
      "Open in People",
    ]);
    const filters = new URL(`https://x${open.getByRole("link", { name: "Open in People" }).getAttribute("href")}`).searchParams.get("f");
    expect(JSON.parse(filters!)).toEqual([
      { field: "sys:department", op: "in_subtree", values: ["product"] },
      { field: "sys:status", op: "eq", value: "ACTIVE" },
    ]);
  });

  it("opens the company's card with no parent, no lead and no list of people", async () => {
    await showDepartments();
    pick("company");
    const open = within(card("company")!);
    expect(isOpenCard("company")).toBe(true);
    expect(open.queryByText("Part of")).toBeNull();
    expect(open.queryByText("Lead")).toBeNull();
    expect(open.getByText("Product, Sales")).toBeInTheDocument();
    expect(open.queryByRole("link")).toBeNull();
  });

  it("Find my department opens the way to the deepest one the reader is in and marks it", async () => {
    await showDepartments();
    press("Find my department");
    expect(within(card("brand")!).getByText("Yours")).toBeInTheDocument();
    expect(isOpenCard("brand")).toBe(false);
    expect(middle("brand").x).toBeCloseTo(CANVAS.w / 2);
    pick("design");
    expect(screen.queryByText("Yours")).toBeNull();
  });

  it("offers no Find my department to somebody in none", async () => {
    mockMe = "nobody";
    await showDepartments();
    expect(tool("Find my department")).toBeNull();
  });

  it("Fit to screen folds back to the first level", async () => {
    await showDepartments();
    fireEvent.click(pill("product")!);
    press("Fit to screen");
    expect(cards()).toEqual(["company", "product", "sales"]);
  });

  it("shows the company alone when there are no departments, with nothing to edit", async () => {
    mockAccess = EDITS_DEPARTMENTS;
    answer(DEPARTMENTS, []);
    await showDepartments();
    expect(cards()).toEqual(["company"]);
    expect(tool("Edit departments")).toBeNull();
  });

  describe("editing by hand", () => {
    const edit = async () => {
      mockAccess = EDITS_DEPARTMENTS;
      const client = await showDepartments();
      press("Edit departments");
      return client;
    };

    it("is offered only to who may edit departments, whomever they may move among people", async () => {
      await showDepartments();
      expect(tool("Edit departments")).toBeNull();
    });

    it("puts a department inside the one it is dropped on, and reads the chart again", async () => {
      await edit();
      expect(screen.getByText("Drop a department on another one to put it inside.")).toBeInTheDocument();
      carry("sales", middle("product"));
      expect(screen.getByText("Sales goes inside Product")).toBeInTheDocument();
      answer(DEPARTMENTS, DEPARTMENT_LIST.map((one) => (one.id === "sales" ? { ...one, parentId: "product" } : one)));
      await drop();
      expect(mockMoveDepartment).toHaveBeenCalledWith("sales", { parentId: "product" });
      await waitFor(() => expect(mockShowSuccess).toHaveBeenCalledWith("Sales is now inside Product"));
      await ready("design");
      expect(pill("company")).toHaveAttribute("aria-expanded", "true");
      expect(cards()).toEqual(["company", "design", "product", "sales"]);
      expect(mockHold).not.toHaveBeenCalled();
    });

    it("refuses a drop where the department already is and inside its own branch", async () => {
      await edit();
      carry("sales", middle("company"));
      expect(canvas().className).toContain("cursor-not-allowed");
      await drop();
      fireEvent.click(pill("product")!);
      carry("product", middle("design"));
      expect(canvas().className).toContain("cursor-not-allowed");
      await drop();
      expect(mockMoveDepartment).not.toHaveBeenCalled();
    });

    it("takes a department to the top by the company's card and by the drop place", async () => {
      await edit();
      fireEvent.click(pill("product")!);
      carry("design", middle("company"));
      await drop();
      expect(mockMoveDepartment).toHaveBeenCalledWith("design", { parentId: null });
      await waitFor(() => expect(mockShowSuccess).toHaveBeenCalledWith("Design is now a top-level department"));

      const restore = placeAt({ left: 100, top: 100, right: 300, bottom: 150 });
      carry("design", { x: 200, y: 120 });
      expect(dropPlace()).toHaveTextContent("Drop here to make it a top-level department");
      expect(dropPlace()).toHaveAttribute("data-over");
      await drop();
      restore();
      expect(mockMoveDepartment).toHaveBeenCalledTimes(2);
    });

    it("offers no drop place for a department already at the top", async () => {
      await edit();
      carry("sales", { x: 20, y: 700 });
      expect(dropPlace()).toBeNull();
      await drop();
    });

    it("never carries the company", async () => {
      await edit();
      const before = view();
      const from = middle("company");
      pointer("pointerdown", card("company")!.firstElementChild!, from);
      pointer("pointermove", canvas(), { x: from.x + 30, y: from.y }, { x: 30, y: 0 });
      expect(view().x).toBe(before.x + 30);
    });

    it("says why when the server refuses", async () => {
      mockMoveDepartment.mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "No" });
      await edit();
      carry("sales", middle("product"));
      await drop();
      await waitFor(() => expect(mockShowError).toHaveBeenCalled());
      expect(mockShowSuccess).not.toHaveBeenCalled();
    });
  });
});

describe("the canvas both views stand on", () => {
  it("switches the view in the address, keeps the rest of it and closes the open card", async () => {
    await showPeople("team=squad");
    await ready("cara");
    pick("eve");
    openMenu("People");
    fireEvent.click(screen.getByRole("menuitemradio", { name: "Departments" }));
    expect(mockAddress.replaced).toEqual(["/organization/chart?team=squad&view=departments"]);
    await ready("company");
    expect(cards()).toEqual(["company", "product", "sales"]);

    openMenu("Departments");
    fireEvent.click(screen.getByRole("menuitemradio", { name: "People" }));
    expect(mockAddress.replaced[1]).toBe("/organization/chart?team=squad");
    await ready("ada");
    expect(isOpenCard("eve")).toBe(false);
  });

  it("keeps editing on in the other view only where the reader may edit it", async () => {
    await showPeople();
    press("Edit reporting lines");
    act(() => mockGo("/organization/chart?view=departments"));
    await ready("company");
    expect(screen.queryByText("Editing departments")).toBeNull();
    act(() => mockGo("/organization/chart"));
    await ready("ada");
    expect(screen.queryByText("Editing reporting lines")).toBeNull();
  });

  it("carries editing over to a view the reader may edit too", async () => {
    mockAccess = EDITS_DEPARTMENTS;
    const client = await showPeople();
    await act(async () => void (await client.prefetchQuery({ queryKey: ["ORG_CHART_UNITS", "DEPARTMENT"], queryFn: () => DEPARTMENT_LIST })));
    press("Edit reporting lines");
    act(() => mockGo("/organization/chart?view=departments"));
    await ready("company");
    expect(screen.getByText("Editing departments")).toBeInTheDocument();
  });

  it("zooms by its buttons in steps of 25 %, by the wheel with Ctrl, and pans by the wheel alone", async () => {
    await showPeople();
    press("Zoom out");
    expect(screen.getByText("75%")).toBeInTheDocument();
    press("Zoom in");
    press("Zoom in");
    press("Zoom in");
    press("Zoom in");
    expect(screen.getByText("175%")).toBeInTheDocument();
    expect(tool("Zoom in")).toBeDisabled();

    const before = view();
    fireEvent.wheel(canvas(), { deltaX: 10, deltaY: 20 });
    expect(view()).toEqual({ ...before, x: before.x - 10, y: before.y - 20 });
    fireEvent.wheel(canvas(), { deltaY: 100, ctrlKey: true });
    expect(view().k).toBeLessThan(before.k);
  });

  it("draws only the cards near the screen", async () => {
    await showPeople();
    fireEvent.wheel(canvas(), { deltaY: 2000 });
    expect(cards()).toEqual([]);
    fireEvent.wheel(canvas(), { deltaY: -2000 });
    expect(card("ada")).not.toBeNull();
  });

  describe("the minimap", () => {
    const map = () => screen.queryByRole("img", { name: "Where you are on the chart" });

    it("draws the whole company while branches are folded, and goes once all of it is on screen", async () => {
      answer(PEOPLE, PEOPLE_LIST.filter((one) => ["ada", "ben", "cara"].includes(one.id)));
      await showPeople();
      expect(map()!.querySelectorAll("rect")).toHaveLength(3 + 1);
      fireEvent.click(pill("ben")!);
      expect(map()).toBeNull();
    });

    it("goes to the card nearest the press, opening the way to it", async () => {
      await showPeople();
      const marks = [...map()!.querySelectorAll("rect")];
      const lowest = marks.slice(0, -1).reduce((a, b) => (Number(b.getAttribute("y")) > Number(a.getAttribute("y")) ? b : a));
      const at = { x: Number(lowest.getAttribute("x")) + 1, y: Number(lowest.getAttribute("y")) + 1 };
      expect(card("dan")).toBeNull();
      pointer("pointerdown", map()!, at);
      expect(card("dan")).not.toBeNull();
      expect(isOpenCard("dan")).toBe(false);
      expect(middle("dan").x).toBeCloseTo(CANVAS.w / 2);
    });

    it("stays away while the open card lies under it", async () => {
      await showPeople();
      // Eve's card is brought to the corner the minimap stands in.
      const at = middle("eve");
      fireEvent.wheel(canvas(), { deltaX: at.x - 1050, deltaY: at.y - 650 });
      expect(map()).not.toBeNull();
      pick("eve");
      expect(map()).toBeNull();
      fireEvent.wheel(canvas(), { deltaX: 600, deltaY: 0 });
      expect(map()).toBeNull();
      fireEvent.keyDown(window, { key: "Escape" });
      expect(map()).not.toBeNull();
    });
  });

  describe("the picture of what is on screen", () => {
    const download = async () => {
      openMenu("Download");
      await act(async () => void fireEvent.click(screen.getByRole("menuitem", { name: /Image/ })));
    };

    it("holds the people on screen, the picked one marked", async () => {
      const blob = new Blob(["png"]);
      mockDraw.mockResolvedValue(blob);
      await showPeople();
      pick("ben");
      await download();
      const [scene] = mockDraw.mock.calls[0];
      expect(scene.cards).toContainEqual(expect.objectContaining({ title: "Ben Lead", lines: ["Ben's job", "Design"], accent: true }));
      expect(scene.cards).toContainEqual(expect.objectContaining({ title: "Ada Top", accent: false }));
      expect(scene.connectors.filter((one: { accent: boolean }) => one.accent)).toHaveLength(1);
      expect(scene.groupLabel).toBe("No manager · 1");
      expect(mockSave).toHaveBeenCalledWith(blob, "Acme · Org chart.png");
    });

    it("holds the departments on screen with their leads", async () => {
      mockDraw.mockResolvedValue(new Blob(["png"]));
      await showDepartments();
      await download();
      const [scene] = mockDraw.mock.calls[0];
      expect(scene.cards.map((one: { title: string; lines: string[] }) => [one.title, one.lines])).toEqual([
        ["Acme", [""]],
        ["Product", ["Ada Top"]],
        ["Sales", [""]],
      ]);
      expect(scene.groupLabel).toBeNull();
    });

    it("says so when the browser cannot draw it", async () => {
      mockDraw.mockResolvedValue(null);
      await showPeople();
      await download();
      expect(mockShowError).toHaveBeenCalledWith(new Error("We couldn’t make the picture. Try again with less of the chart on screen."));
      expect(mockSave).not.toHaveBeenCalled();
    });
  });

  describe("before there is a chart", () => {
    it("shows the skeleton only for a wait the reader notices", async () => {
      jest.useFakeTimers();
      mockAnswers.set(PEOPLE, () => new Promise(() => undefined));
      show();
      act(() => void jest.advanceTimersByTime(299));
      expect(screen.queryByRole("status", { name: "Loading the org chart" })).toBeNull();
      act(() => void jest.advanceTimersByTime(1));
      expect(screen.getByRole("status", { name: "Loading the org chart" })).toBeInTheDocument();
      expect(tool("Download")).toBeNull();
      expect(tool("People")).not.toBeNull();
    });

    it("waits for the departments on their own chart, and not for the teams on the people's", async () => {
      mockAnswers.set(TEAMS, () => new Promise(() => undefined));
      mockAnswers.set(DEPARTMENTS, () => new Promise(() => undefined));
      await showPeople();
      act(() => mockGo("/organization/chart?view=departments"));
      expect(await screen.findByRole("status", { name: "Loading the org chart" })).toBeInTheDocument();
      expect(cards()).toEqual([]);
    });

    it("says the chart did not load, and Try again asks for what failed", async () => {
      mockAnswers.set(PEOPLE, () => Promise.reject(new Error("Broken")));
      show();
      expect(await screen.findByText("We couldn’t load the org chart")).toBeInTheDocument();
      expect(tool("People")).toBeNull();
      answer(PEOPLE, PEOPLE_LIST);
      fireEvent.click(screen.getByRole("button", { name: /Try again/ }));
      await ready("ada");
    });

    it("asks again for the departments alone when it is they who failed", async () => {
      mockAnswers.set(DEPARTMENTS, () => Promise.reject(new Error("Broken")));
      show("view=departments");
      await screen.findByText("We couldn’t load the org chart");
      mockAsked.length = 0;
      answer(DEPARTMENTS, DEPARTMENT_LIST);
      fireEvent.click(screen.getByRole("button", { name: /Try again/ }));
      await ready("company");
      expect(mockAsked).toEqual([DEPARTMENTS]);
    });

    it("draws the people without their teams when only the teams failed", async () => {
      mockAnswers.set(TEAMS, () => Promise.reject(new Error("Broken")));
      await showPeople();
      expect(tool("Show a team")).toBeNull();
    });

    it("keeps the chart when a refresh fails", async () => {
      const client = await showPeople();
      mockAnswers.set(PEOPLE, () => Promise.reject(new Error("Broken")));
      await act(async () => void (await client.invalidateQueries()));
      expect(card("ada")).not.toBeNull();
      expect(screen.queryByText("We couldn’t load the org chart")).toBeNull();
    });

    it("tells somebody alone in the company to add people", async () => {
      mockAccess = access({ "PEOPLE.PROFILE": { MANAGE: ["COMPANY"] } });
      answer(PEOPLE, [person("dan", "Dan Low", null)]);
      show();
      expect(await screen.findByText("No one else here yet")).toBeInTheDocument();
      expect(within(canvas()).getByText("You")).toBeInTheDocument();
      expect(tool("Download")).toBeNull();
      expect(tool("Fit to screen")).toBeNull();
      fireEvent.click(within(canvas()).getByRole("button", { name: /Add person/ }));
      expect(screen.getByRole("dialog", { name: "Add person" })).toBeInTheDocument();
    });

    it("draws the departments of a company of one", async () => {
      answer(PEOPLE, [person("dan", "Dan Low", null)]);
      await showDepartments();
      expect(cards()).toEqual(["company", "product", "sales"]);
    });
  });

  it("offers Add person only to who may add people to the company", async () => {
    await showPeople();
    expect(tool("Add person")).toBeNull();
  });
});
