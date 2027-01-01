import { act, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { CompanyCalendarBoardContainer } from "@/components/modules/calendar/components/CompanyCalendarBoardContainer/CompanyCalendarBoardContainer";
import {
  useCompanyCalendarAbsences,
  useCompanyCalendarGroups,
  useCompanyCalendarMarks,
  useCompanyCalendarOffCount,
  useCompanyCalendarPeople,
} from "@/components/modules/calendar/hooks/useCompanyCalendar";
import { useCalendarViewMutations, useCalendarViews } from "@/components/modules/calendar/hooks/useCalendarViews";
import { ForbiddenError } from "@/components/clients/exceptions";
import { useUserFields } from "@/components/hooks/useUserFields";
import { useUser } from "@/components/hooks/useUser/useUser";
import type { CalendarView } from "@/models/calendarView";
import type { CompanyCalendarAbsence, CompanyCalendarGrouping } from "@/models/calendar";
import type { LeaveDecisions } from "@/components/modules/calendar/components/CompanyCalendarBoard/boardContext";
import type { ViewPill } from "@/components/ui/SavedViews";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";

let search = new URLSearchParams();
const mockPush = jest.fn();
const mockReplace = jest.fn();
let mockSeesOthers = false;
jest.mock("next/navigation", () => ({
  useSearchParams: () => search,
  usePathname: () => "/calendar",
  useRouter: () => ({ push: mockPush, replace: mockReplace }),
}));
jest.mock("@tanstack/react-query", () => ({ ...jest.requireActual("@tanstack/react-query"), useQueryClient: () => ({ getQueryData: () => undefined, invalidateQueries: jest.fn() }) }));
jest.mock("@/components/hooks/useDebouncedValue", () => ({
  useDebouncedValue: (value: string) => value,
}));
jest.mock("@/components/hooks/useUserFields", () => ({ useUserFields: jest.fn() }));
jest.mock("@/components/hooks/useUser/useUser", () => ({ useUser: jest.fn() }));
jest.mock("@/components/providers/CompanyDataProvider/CompanyDataProvider", () => ({
  useCompanyData: () => ({ company: undefined }),
}));
jest.mock("@/components/modules/calendar/hooks/useCompanyCalendar", () => ({
  COMPANY_CALENDAR_ABSENCES_QUERY_KEY: "absences",
  useCompanyCalendarPeople: jest.fn(),
  useCompanyCalendarGroups: jest.fn(),
  useCompanyCalendarMarks: jest.fn(),
  useCompanyCalendarAbsences: jest.fn(),
  useCompanyCalendarViewCounts: () => ({}),
  useCompanyCalendarOffCount: jest.fn(),
}));
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({
  useCurrentUser: () => ({ userId: "me", user: { teams: mockTeams.current } }),
}));
const mockAccess: { current: { hasReports?: boolean } | null } = { current: null };
const mockTeams: { current: { id: string; name: string }[] } = { current: [{ id: "t-design", name: "Design" }] };
jest.mock("@/components/auth/useAccess", () => ({
  useCanAccess: () => false,
  useCanAny: () => mockSeesOthers,
  useAccess: () => ({ access: mockAccess.current }),
}));
jest.mock("@/components/modules/calendar/hooks/useCalendarViews", () => ({
  useCalendarViews: jest.fn(),
  useCalendarViewMutations: jest.fn(),
}));
jest.mock("@/lib/feedback/holdWithUndo", () => ({ holdWithUndo: jest.fn() }));
let mockRequest: object | undefined;
jest.mock("@/components/modules/timeOff/lib/requestQuery", () => ({
  ...jest.requireActual("@/components/modules/timeOff/lib/requestQuery"),
  useLeaveRequestContext: (id: string | null) => ({ data: id && mockRequest ? { request: mockRequest } : undefined }),
}));
jest.mock("@/components/modules/timeOff", () => ({
  DeclineLeaveDialog: ({ target }: { target: { requestId: string; version?: number | null; startDate: string; firstName?: string | null } | null }) =>
    target ? <div data-test="decline-dialog">{`${target.requestId} ${target.firstName ?? ""} v${target.version} ${target.startDate}`}</div> : null,
}));
jest.mock("@/components/modules/calendar/components/CompanyRequestsDialog", () => ({
  CompanyRequestsDialog: ({ waitingOn, onClose }: { waitingOn?: string | null; onClose: () => void }) => (
    <button type="button" onClick={onClose}>{`requests on ${waitingOn ?? "any"}`}</button>
  ),
}));
jest.mock("@/components/modules/calendar/components/CompanyCalendarToolbar/CompanyCalendarExport", () => ({
  CompanyCalendarExport: ({ offOn, person }: { offOn?: string | null; person?: string | null }) => (
    <>
      <span data-test="export-off-on">{offOn ?? "everybody"}</span>
      <span data-test="export-person">{person ?? "everybody"}</span>
    </>
  ),
}));

type ToolbarDouble = {
  grouping: CompanyCalendarGrouping | null;
  groupingOptions: CompanyCalendarGrouping[];
  onGroupingChange: (next: CompanyCalendarGrouping | null) => void;
  person: string | null;
  onClearPerson: () => void;
};
type ViewsDouble = {
  builtIns: ViewPill[];
  views: CalendarView[];
  activeId: string | null;
  onPick: (id: string) => void;
  onSave: (name: string) => void;
  onDelete: (view: CalendarView) => void;
  onReorder: (ids: string[]) => void;
};
type BoardDouble = { scale: string; scrollTarget: { iso: string }; grouped?: ReactNode; overlay?: ReactNode; foot?: ReactNode; decisions: LeaveDecisions; users: { id: string }[] };

// The toolbar, the views row and the board are stand-ins: what is under test is the state between them.
jest.mock("@/components/modules/calendar/components/CompanyCalendarToolbar/CompanyCalendarToolbar", () => ({
  usePersonField: () => ({ key: "person", label: "Person", operators: ["eq"], valueSource: "people", group: "System" }),
  useMyTeamField: () => ({ key: "sys:my_team", label: "My team", operators: ["eq"], valueSource: "freeText", group: "System" }),
  CompanyCalendarToolbar: (props: ToolbarDouble) => (
    <div>
      <span data-test="grouping">{props.grouping ?? "flat"}</span>
      <span data-test="options">{props.groupingOptions.join(",")}</span>
      <span data-test="person">{props.person ?? "nobody"}</span>
      <button type="button" onClick={() => props.onGroupingChange("TEAM")}>group by team</button>
      <button type="button" onClick={props.onClearPerson}>clear person</button>
    </div>
  ),
}));
jest.mock("@/components/ui/SavedViews", () => ({
  ViewsRow: (props: ViewsDouble) => (
    <div>
      <span data-test="active">{props.activeId ?? "none"}</span>
      <span data-test="builtins">{props.builtIns.map((b) => b.name).join(",")}</span>
      {[...props.builtIns, ...props.views].map((v) => (
        <button type="button" key={v.id} onClick={() => props.onPick(v.id)}>
          open {v.name}
        </button>
      ))}
      <button type="button" onClick={() => props.onSave("Mine")}>save</button>
      <button type="button" onClick={() => props.onReorder(["b", "a"])}>reorder</button>
      {props.views.map((v) => (
        <button type="button" key={v.id} onClick={() => props.onDelete(v)}>delete {v.name}</button>
      ))}
    </div>
  ),
  ShareViewButton: () => null,
  ShareViewPill: () => null,
  ShareFilterChips: () => null,
  ShareFilterChip: () => null,
  shareChipClass: "",
}));
let board: BoardDouble | null = null;
jest.mock("@/components/modules/calendar/components/CompanyCalendarBoard/CompanyCalendarBoard", () => ({
  CompanyCalendarBoard: (props: BoardDouble) => {
    board = props;
    return (
      <div data-test="board">
        {props.overlay ? props.overlay : props.grouped === undefined ? "flat board" : "grouped board"}
        {props.foot}
        <span data-test="rows">{props.users.map((u) => u.id).join(",")}</span>
      </div>
    );
  },
}));
jest.mock("@/components/modules/calendar/components/CompanyCalendarGroupedRows/CompanyCalendarGroupedRows", () => ({
  CompanyCalendarGroupedRows: () => null,
}));

const view = (id: string, grouping?: unknown): CalendarView => ({
  id,
  name: id,
  payload: { filters: [], density: "month", ...(grouping === undefined ? {} : { grouping }) } as CalendarView["payload"],
});

const createView = jest.fn();
const reorderViews = jest.fn();
const holdDelete = jest.fn();

const pending = (over: Partial<CompanyCalendarAbsence> = {}): CompanyCalendarAbsence => ({
  userId: "u1",
  startDate: "2026-12-14",
  endDate: "2026-12-18",
  status: "PENDING",
  requestId: "r1",
  awaitingYou: true,
  ...over,
});

describe("CompanyCalendarBoardContainer", () => {
  beforeEach(() => {
    search = new URLSearchParams();
    mockSeesOthers = false;
    board = null;
    mockRequest = undefined;
    (useUserFields as jest.Mock).mockReturnValue({
      data: [
        { id: "sys:department", viewScopes: ["COMPANY"] },
        { id: "sys:team", viewScopes: ["COMPANY"] },
        { id: "sys:office", viewScopes: ["SELF"] },
      ],
    });
    (useUser as jest.Mock).mockReturnValue({ data: undefined, error: undefined });
    (useCompanyCalendarPeople as jest.Mock).mockReturnValue({
      data: { pages: [{ users: [{ id: "u1" }], nextCursor: null }] },
      isLoading: false,
    });
    (useCompanyCalendarGroups as jest.Mock).mockReturnValue({ data: [], isLoading: false });
    (useCompanyCalendarMarks as jest.Mock).mockReturnValue({ data: [] });
    (useCompanyCalendarAbsences as jest.Mock).mockReturnValue({ data: [] });
    (useCompanyCalendarOffCount as jest.Mock).mockReturnValue({ data: 0 });
    (useCalendarViews as jest.Mock).mockReturnValue({
      data: [view("Legacy"), view("By department", "DEPARTMENT"), view("Tampered", "nonsense")],
    });
    (useCalendarViewMutations as jest.Mock).mockReturnValue({
      create: { mutate: createView, isPending: false },
      update: { mutate: jest.fn(), isPending: false },
      remove: { hold: holdDelete, isPending: false },
      reorder: { mutate: reorderViews, isPending: false },
    });
    jest.mocked(holdWithUndo).mockReset().mockResolvedValue(true);
  });

  describe("grouping", () => {
    it("offers only the dimensions the reader may read company-wide", () => {
      render(<CompanyCalendarBoardContainer />);
      expect(screen.getByTestId("options")).toHaveTextContent("DEPARTMENT,TEAM");
    });

    it("switches the board's shape and turns the flat roster off while grouped", () => {
      (useCompanyCalendarGroups as jest.Mock).mockReturnValue({ data: [{ id: "t1", name: "Design", count: 3 }], isLoading: false });
      render(<CompanyCalendarBoardContainer />);
      expect(screen.getByTestId("board")).toHaveTextContent("flat board");

      fireEvent.click(screen.getByText("group by team"));

      expect(screen.getByTestId("board")).toHaveTextContent("grouped board");
      expect(useCompanyCalendarGroups).toHaveBeenLastCalledWith(expect.objectContaining({ groupBy: "TEAM" }));
      expect(useCompanyCalendarPeople).toHaveBeenLastCalledWith(expect.objectContaining({ enabled: false }));
    });

    it("saves the grouping and the scale with the view", () => {
      render(<CompanyCalendarBoardContainer />);
      fireEvent.click(screen.getByText("group by team"));
      fireEvent.click(screen.getByText("save"));

      expect(createView).toHaveBeenCalledWith(
        { name: "Mine", payload: { filters: [], density: "month", grouping: "TEAM" } },
        expect.anything(),
      );
    });

    it("reopens a grouped view grouped, a view without a grouping flat, and one it does not know flat", () => {
      render(<CompanyCalendarBoardContainer />);

      fireEvent.click(screen.getByText("open By department"));
      expect(screen.getByTestId("grouping")).toHaveTextContent("DEPARTMENT");

      fireEvent.click(screen.getByText("open Legacy"));
      expect(screen.getByTestId("grouping")).toHaveTextContent("flat");

      fireEvent.click(screen.getByText("group by team"));
      fireEvent.click(screen.getByText("open Tampered"));
      expect(screen.getByTestId("grouping")).toHaveTextContent("flat");
    });

    it("leaves the grouping alone when the reader goes back to Everyone", () => {
      render(<CompanyCalendarBoardContainer />);
      fireEvent.click(screen.getByText("group by team"));
      fireEvent.click(screen.getByText("open Everyone"));
      expect(screen.getByTestId("grouping")).toHaveTextContent("TEAM");
    });
  });

  describe("views", () => {
    it("starts on Everyone, and offers My team to a reader with a team", () => {
      render(<CompanyCalendarBoardContainer />);
      expect(screen.getByTestId("active")).toHaveTextContent("everyone");
      expect(screen.getByTestId("builtins")).toHaveTextContent("Everyone,My team");
    });

    // The server reads the marker as the reader's own teams or anybody below them: an "or" the filter list cannot say.
    it("narrows My team to the reader's team, which the server resolves", () => {
      render(<CompanyCalendarBoardContainer />);
      fireEvent.click(screen.getByText("open My team"));
      expect(useCompanyCalendarPeople).toHaveBeenLastCalledWith(
        expect.objectContaining({ filters: [{ field: "sys:my_team", op: "eq" }] }),
      );
    });

    it("offers a manager in no team My team too", () => {
      mockAccess.current = { hasReports: true };
      mockTeams.current = [];
      try {
        render(<CompanyCalendarBoardContainer />);
        expect(screen.getByTestId("builtins")).toHaveTextContent("Everyone,My team");
      } finally {
        mockAccess.current = null;
        mockTeams.current = [{ id: "t-design", name: "Design" }];
      }
    });

    it("goes back to Everyone when the open view is deleted, and stays put for another or a refusal", async () => {
      render(<CompanyCalendarBoardContainer />);
      fireEvent.click(screen.getByText("open Legacy"));

      holdDelete.mockResolvedValueOnce(true);
      await act(async () => { fireEvent.click(screen.getByText("delete Tampered")); });
      expect(screen.getByTestId("active")).toHaveTextContent("Legacy");

      holdDelete.mockResolvedValueOnce(false);
      await act(async () => { fireEvent.click(screen.getByText("delete Legacy")); });
      expect(screen.getByTestId("active")).toHaveTextContent("Legacy");

      holdDelete.mockResolvedValueOnce(true);
      await act(async () => { fireEvent.click(screen.getByText("delete Legacy")); });
      expect(screen.getByTestId("active")).toHaveTextContent("everyone");
      expect(holdDelete).toHaveBeenLastCalledWith(expect.objectContaining({ id: "Legacy" }));
    });

    it("saves a new order at once", () => {
      render(<CompanyCalendarBoardContainer />);
      fireEvent.click(screen.getByText("reorder"));
      expect(reorderViews).toHaveBeenCalledWith(["b", "a"], expect.anything());
    });
  });

  describe("the address", () => {
    it("opens a shared link as it was shared", () => {
      search = new URLSearchParams({
        f: JSON.stringify([{ field: "sys:office", op: "eq", value: "o1" }]),
        group: "department",
        scale: "week",
      });
      render(<CompanyCalendarBoardContainer />);
      expect(screen.getByTestId("grouping")).toHaveTextContent("DEPARTMENT");
      expect(useCompanyCalendarGroups).toHaveBeenLastCalledWith(
        expect.objectContaining({ filters: [{ field: "sys:office", op: "eq", value: "o1" }] }),
      );
      expect(screen.getByTestId("active")).toHaveTextContent("none");
    });

    it("keeps the address's own shape over the view it names", () => {
      search = new URLSearchParams({ view: "By-department", group: "team" });
      (useCalendarViews as jest.Mock).mockReturnValue({ data: [view("By-department", "DEPARTMENT")] });
      render(<CompanyCalendarBoardContainer />);
      expect(screen.getByTestId("active")).toHaveTextContent("By-department");
      expect(screen.getByTestId("grouping")).toHaveTextContent("TEAM");
    });

    it("keeps the address's scale over the one its view was saved with", () => {
      search = new URLSearchParams({ view: "Weekly" });
      const weekly = view("Weekly");
      (useCalendarViews as jest.Mock).mockReturnValue({
        data: [{ ...weekly, payload: { ...weekly.payload, density: "week" } }],
      });
      render(<CompanyCalendarBoardContainer />);
      expect(screen.getByTestId("active")).toHaveTextContent("Weekly");
      expect(board!.scale).toBe("month");

      fireEvent.click(screen.getByText("open Weekly"));
      expect(board!.scale).toBe("week");
    });

    it("lands where a plain address does when its day does not exist", () => {
      const { unmount } = render(<CompanyCalendarBoardContainer />);
      const landing = board!.scrollTarget.iso;
      unmount();

      search = new URLSearchParams({ from: "2026-02-30" });
      render(<CompanyCalendarBoardContainer />);
      expect(board!.scrollTarget.iso).toBe(landing);
    });

    it("shows one person from ?person=, and no one else", () => {
      search = new URLSearchParams({ person: "p-ruta" });
      (useUser as jest.Mock).mockReturnValue({
        data: { firstName: "Rūta", lastName: "Jonaitė", email: "ruta@example.com", avatarUrl: null },
        error: undefined,
      });
      render(<CompanyCalendarBoardContainer />);

      expect(screen.getByTestId("person")).toHaveTextContent("p-ruta");
      expect(screen.getByTestId("rows")).toHaveTextContent("p-ruta");
      expect(screen.getByTestId("export-person")).toHaveTextContent("p-ruta");
      expect(useCompanyCalendarPeople).toHaveBeenLastCalledWith(expect.objectContaining({ enabled: false }));

      fireEvent.click(screen.getByText("clear person"));
      expect(screen.getByTestId("rows")).toHaveTextContent("u1");
      expect(screen.getByTestId("export-person")).toHaveTextContent("everybody");
    });

    it("writes the state back into the address", () => {
      jest.useFakeTimers();
      const replace = jest.spyOn(window.history, "replaceState");
      render(<CompanyCalendarBoardContainer />);
      fireEvent.click(screen.getByText("group by team"));
      act(() => {
        jest.advanceTimersByTime(400);
      });
      expect(replace.mock.calls.at(-1)?.[2]).toContain("group=team");
      replace.mockRestore();
      jest.useRealTimers();
    });
  });

  describe("people off today", () => {
    const today = (() => {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    })();

    it("is not offered when nobody is off", () => {
      render(<CompanyCalendarBoardContainer />);
      expect(screen.queryByText(/off today/)).not.toBeInTheDocument();
    });

    it("counts within the current view on the reader's own today, and narrows the board to who is off", () => {
      (useCompanyCalendarOffCount as jest.Mock).mockReturnValue({ data: 3 });
      render(<CompanyCalendarBoardContainer />);
      fireEvent.click(screen.getByText("open My team"));
      expect(useCompanyCalendarOffCount).toHaveBeenLastCalledWith(
        expect.objectContaining({ day: today, filters: [{ field: "sys:my_team", op: "eq" }] }),
      );
      expect(useCompanyCalendarPeople).toHaveBeenLastCalledWith(expect.objectContaining({ offOn: null }));

      fireEvent.click(screen.getByRole("button", { name: "3 people off today" }));
      expect(useCompanyCalendarPeople).toHaveBeenLastCalledWith(expect.objectContaining({ offOn: today }));
      expect(screen.getByTestId("active")).toHaveTextContent("my-team");
      expect(screen.getByTestId("export-off-on")).toHaveTextContent(today);

      fireEvent.click(screen.getByRole("button", { name: "Show everyone" }));
      expect(screen.getByTestId("export-off-on")).toHaveTextContent("everybody");
      expect(useCompanyCalendarPeople).toHaveBeenLastCalledWith(expect.objectContaining({ offOn: null }));
    });

    it("narrows a grouped board's headers too", () => {
      (useCompanyCalendarOffCount as jest.Mock).mockReturnValue({ data: 1 });
      render(<CompanyCalendarBoardContainer />);
      fireEvent.click(screen.getByText("group by team"));
      fireEvent.click(screen.getByRole("button", { name: "1 person off today" }));
      expect(useCompanyCalendarGroups).toHaveBeenLastCalledWith(expect.objectContaining({ groupBy: "TEAM", offOn: today }));
    });
  });

  describe("deciding from the card", () => {
    it("lets only whoever the request waits on decide it", () => {
      render(<CompanyCalendarBoardContainer />);
      const { canDecide } = board!.decisions;
      expect(canDecide(pending())).toBe(true);
      expect(canDecide(pending({ awaitingYou: false }))).toBe(false);
      expect(canDecide(pending({ status: "APPROVED" }))).toBe(false);
      expect(canDecide(pending({ requestId: undefined }))).toBe(false);
    });

    it("holds an approval on the server with Undo, and keeps nothing back on the page", () => {
      const { unmount } = render(<CompanyCalendarBoardContainer />);
      act(() => board!.decisions.approve({ requestId: "r1", version: 4, acceptShortBalance: true, acceptRuleBreaks: true }));

      expect(holdWithUndo).toHaveBeenCalledTimes(1);
      expect(jest.mocked(holdWithUndo).mock.calls[0][0]).toMatchObject({
        kind: "TIME_OFF_APPROVE",
        targetId: "r1",
        payload: { version: 4, acceptShortBalance: true, acceptRuleBreaks: true },
        message: "Time off approved",
      });
      // Leaving the page sends nothing more: the answer is already on the server.
      unmount();
      expect(holdWithUndo).toHaveBeenCalledTimes(1);
    });

    it("declines in its own small window, with the person's name", () => {
      render(<CompanyCalendarBoardContainer />);
      act(() => board!.decisions.decline(pending(), 4, "Rūta Jankauskienė"));
      expect(screen.getByTestId("decline-dialog")).toHaveTextContent("r1 Rūta Jankauskienė v4 2026-12-14");
    });

    it("takes the new dates and version into the open window once the request is read again", () => {
      const { rerender } = render(<CompanyCalendarBoardContainer />);
      act(() => board!.decisions.decline(pending(), 4, "Rūta Jankauskienė"));
      mockRequest = { version: 5, startDate: "2026-12-15", endDate: "2026-12-18" };
      rerender(<CompanyCalendarBoardContainer />);
      expect(screen.getByTestId("decline-dialog")).toHaveTextContent("v5 2026-12-15");
    });

    it("opens the request in full over the board through the address", () => {
      render(<CompanyCalendarBoardContainer />);
      render(<>{board!.decisions.openFull(pending())}</>);
      fireEvent.click(screen.getByRole("button", { name: "Open the request in full" }));
      expect(mockPush).toHaveBeenCalledWith(expect.stringMatching(/^\/calendar\?.*leaveRequest=r1/), { scroll: false });
    });
  });

  it("opens All requests on one policy from the address, and closing takes it off", () => {
    search = new URLSearchParams({ scale: "week", waitingOn: "p1" });
    const { unmount } = render(<CompanyCalendarBoardContainer />);
    expect(screen.queryByText("requests on p1")).toBeNull();
    unmount();
    mockSeesOthers = true;
    render(<CompanyCalendarBoardContainer />);
    fireEvent.click(screen.getByText("requests on p1"));
    expect(mockReplace).toHaveBeenCalledWith("/calendar?scale=week", { scroll: false });
  });

  describe("states", () => {
    it("says nobody matches the filters, with Clear all", () => {
      search = new URLSearchParams({ f: JSON.stringify([{ field: "sys:office", op: "eq", value: "o1" }]) });
      (useCompanyCalendarPeople as jest.Mock).mockReturnValue({ data: { pages: [{ users: [], nextCursor: null }] }, isLoading: false });
      render(<CompanyCalendarBoardContainer />);
      expect(screen.getByText("No one matches these filters")).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Clear all" })).toBeInTheDocument();
    });

    it("keeps the board when a re-read fails, and gives it up to a refusal", () => {
      const failed = { isLoading: false, isError: true, error: new Error("x"), refetch: jest.fn() };
      (useCompanyCalendarPeople as jest.Mock).mockReturnValue({ ...failed, data: { pages: [{ users: [{ id: "u1" }], nextCursor: null }] } });
      (useCompanyCalendarMarks as jest.Mock).mockReturnValue({ ...failed, data: [] });
      (useCompanyCalendarAbsences as jest.Mock).mockReturnValue({ ...failed, data: [] });
      const { unmount } = render(<CompanyCalendarBoardContainer />);
      expect(screen.getByTestId("board")).toHaveTextContent("flat board");
      unmount();

      (useCompanyCalendarAbsences as jest.Mock).mockReturnValue({ ...failed, error: new ForbiddenError("no"), data: [] });
      render(<CompanyCalendarBoardContainer />);
      expect(screen.queryByTestId("board")).toBeNull();
      expect(screen.getByText("This page is private")).toBeInTheDocument();
    });

    it("gives the board up when the leave of newly loaded days fails, and tries that read again", () => {
      const refetch = jest.fn();
      (useCompanyCalendarAbsences as jest.Mock).mockReturnValue({ data: undefined, isError: true, error: new Error("x"), refetch });
      render(<CompanyCalendarBoardContainer />);
      expect(screen.getByTestId("board")).not.toHaveTextContent("flat board");
      fireEvent.click(screen.getByRole("button", { name: "Try again" }));
      expect(refetch).toHaveBeenCalledTimes(1);
    });

    it("offers the next page again under the rows when it did not load", () => {
      const fetchNextPage = jest.fn();
      (useCompanyCalendarPeople as jest.Mock).mockReturnValue({
        data: { pages: [{ users: [{ id: "u1" }], nextCursor: "c" }] },
        isLoading: false, isError: true, isFetchNextPageError: true, hasNextPage: true, error: new Error("x"), fetchNextPage,
      });
      render(<CompanyCalendarBoardContainer />);
      expect(screen.getByTestId("rows")).toHaveTextContent("u1");
      fireEvent.click(screen.getByRole("button", { name: "Try again" }));
      expect(fetchNextPage).toHaveBeenCalled();
    });

    it("reads the person again when it is the person who did not load", () => {
      const mutate = jest.fn();
      search = new URLSearchParams({ person: "p-ruta" });
      (useUser as jest.Mock).mockReturnValue({ data: undefined, error: new Error("down"), mutate });
      render(<CompanyCalendarBoardContainer />);
      fireEvent.click(screen.getByRole("button", { name: "Try again" }));
      expect(mutate).toHaveBeenCalled();
    });

    it("keeps the tools and offers Try again when the people did not load", () => {
      const refetch = jest.fn();
      (useCompanyCalendarPeople as jest.Mock).mockReturnValue({ isLoading: false, isError: true, error: new Error("x"), refetch });
      render(<CompanyCalendarBoardContainer />);
      expect(screen.getByText("We couldn’t load the calendar")).toBeInTheDocument();
      fireEvent.click(screen.getByRole("button", { name: "Try again" }));
      expect(refetch).toHaveBeenCalled();
      expect(screen.getByTestId("grouping")).toBeInTheDocument();
    });
  });
});
