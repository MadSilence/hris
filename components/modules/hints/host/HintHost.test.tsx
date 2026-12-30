import { act, fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import type { UserSettingsDTO } from "@/api/modules/firstRun/dto";
import { ActionStatus } from "@/components/models/ActionStatus";
import { USER_SETTINGS_QK } from "@/components/modules/firstRun/hooks";
import { partialMock } from "@/test/types";
import type { HintId } from "../catalogue";
import { leadTo, noteReportOpened } from "../store";
import { useHint } from "../useHint";
import { hintSeenAction, reportOpenedAction } from "./actions";
import { HintHost } from "./HintHost";

jest.mock("./actions", () => ({ hintSeenAction: jest.fn(), reportOpenedAction: jest.fn() }));
let impersonating = false;
jest.mock("@/components/providers/ImpersonationProvider/ImpersonationProvider", () => ({
  useImpersonationContext: () => ({ isImpersonating: impersonating }),
}));
jest.mock("@/components/providers/AppDataProvider", () => ({ useAppDataContext: () => ({ internalApiClient: { get: jest.fn() } }) }));

const seen = jest.mocked(hintSeenAction);
const opened = jest.mocked(reportOpenedAction);

const Place = ({ id, ready = true, report, name }: { id: HintId; ready?: boolean; report?: string; name?: string }) => {
  const hint = useHint(id, ready, { of: report, report, values: name ? { name } : undefined });
  return <button type="button" {...hint}>{`use ${id}`}</button>;
};

const show = (settings: Partial<UserSettingsDTO>, places: React.ReactNode) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  const full = partialMock<UserSettingsDTO>({ dismissedHints: [], reportPins: [], reportOpens: {}, welcomeCompletedAt: null, ...settings });
  client.setQueryData(USER_SETTINGS_QK, full);
  seen.mockImplementation(async (id) => {
    const now = client.getQueryData<UserSettingsDTO>(USER_SETTINGS_QK)!;
    return { status: ActionStatus.SUCCESS, data: { ...now, dismissedHints: [...now.dismissedHints, id] } };
  });
  const tree = (content: React.ReactNode) => (
    <QueryClientProvider client={client}>
      {content}
      <HintHost />
    </QueryClientProvider>
  );
  const view = render(tree(places));
  return { client, again: (content: React.ReactNode) => view.rerender(tree(content)) };
};

/** Long enough for the page to be seen standing still. */
const settle = () => act(async () => void (await jest.advanceTimersByTimeAsync(1000)));

beforeEach(() => {
  jest.useFakeTimers();
  impersonating = false;
  leadTo(null);
  seen.mockReset();
  opened.mockReset();
  Object.defineProperty(document, "elementFromPoint", { configurable: true, value: () => null });
  window.innerWidth = 1280;
  window.innerHeight = 800;
  jest.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(500, 300, 120, 36));
  Range.prototype.getClientRects = () => [] as unknown as DOMRectList;
});
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

it("shows a hint once its place is there, records it as seen, and goes on Got it", async () => {
  show({}, <Place id="find-me" />);
  expect(screen.queryByRole("status")).toBeNull();
  await settle();
  expect(screen.getByRole("status")).toHaveTextContent("Lost in the chart?");
  expect(seen).toHaveBeenCalledWith("find-me");
  fireEvent.click(screen.getByRole("button", { name: "Got it" }));
  await settle();
  expect(screen.queryByRole("status")).toBeNull();
  expect(seen).toHaveBeenCalledTimes(1);
});

it("closes on Escape alone, and the page does not hear it", async () => {
  show({}, <Place id="find-me" />);
  await settle();
  const page = jest.fn();
  document.addEventListener("keydown", page);
  fireEvent.keyDown(document.body, { key: "Escape" });
  document.removeEventListener("keydown", page);
  expect(screen.queryByRole("status")).toBeNull();
  expect(page).not.toHaveBeenCalled();
});

it("keeps the hint any page may show until the page has loaded and shown its own", async () => {
  const { client, again } = show({ welcomeCompletedAt: "2020-01-01T00:00:00Z" }, <Place id="search" />);
  let loaded: (value: string) => void = () => undefined;
  void client.fetchQuery({ queryKey: ["requests"], queryFn: () => new Promise<string>((resolve) => { loaded = resolve; }) });
  await settle();
  expect(screen.queryByRole("status")).toBeNull();
  again(<><Place id="search" /><Place id="hub-search" /></>);
  loaded("done");
  await settle();
  expect(seen).toHaveBeenLastCalledWith("hub-search");
  fireEvent.click(screen.getByRole("button", { name: "Got it" }));
  await settle();
  expect(seen).toHaveBeenLastCalledWith("search");
});

it("shows one at a time", async () => {
  show({}, <><Place id="find-me" /><Place id="hub-search" /></>);
  await settle();
  expect(screen.getAllByRole("status")).toHaveLength(1);
  expect(seen).toHaveBeenCalledTimes(1);
});

it("is never shown for a thing already used", async () => {
  const { again } = show({}, <Place id="find-me" ready={false} />);
  fireEvent.click(screen.getByRole("button", { name: "use find-me" }));
  expect(seen).toHaveBeenCalledWith("find-me");
  again(<Place id="find-me" />);
  await settle();
  expect(screen.queryByRole("status")).toBeNull();
});

it("neither shows nor is used up while somebody acts as the person", async () => {
  impersonating = true;
  show({}, <Place id="find-me" />);
  await settle();
  fireEvent.click(screen.getByRole("button", { name: "use find-me" }));
  expect(screen.queryByRole("status")).toBeNull();
  expect(seen).not.toHaveBeenCalled();
});

it("does not count a hint whose place never came into sight", async () => {
  jest.spyOn(Element.prototype, "getBoundingClientRect").mockReturnValue(new DOMRect(500, 1200, 120, 36));
  show({}, <Place id="find-me" />);
  await settle();
  expect(screen.queryByRole("status")).toBeNull();
  expect(seen).not.toHaveBeenCalled();
});

it("keeps the second of two for a later visit", async () => {
  const both = <><Place id="change-manager" /><Place id="find-me" /></>;
  const { again } = show({}, both);
  await settle();
  expect(screen.getByRole("status")).toHaveTextContent("Lost in the chart?");
  fireEvent.click(screen.getByRole("button", { name: "Got it" }));
  await settle();
  expect(screen.queryByRole("status")).toBeNull();
  again(null);
  again(both);
  await settle();
  expect(screen.getByRole("status")).toHaveTextContent("Someone has a new manager?");
});

it("shows step two only after step one led to it", async () => {
  const { again } = show({}, <Place id="draft-with-ai" />);
  await settle();
  expect(screen.queryByRole("status")).toBeNull();
  again(<Place id="describe-flow" />);
  await settle();
  expect(screen.getByRole("status")).toHaveTextContent("1 of 2");
  fireEvent.click(screen.getByRole("button", { name: "use describe-flow" }));
  again(<Place id="draft-with-ai" />);
  await settle();
  expect(screen.getByRole("status")).toHaveTextContent("2 of 2");
});

it("waits for the days it was given", async () => {
  jest.setSystemTime(new Date(2026, 5, 10, 12));
  const { client } = show({ welcomeCompletedAt: new Date(2026, 5, 5, 9).toISOString() }, <Place id="edit-home" />);
  await settle();
  expect(screen.queryByRole("status")).toBeNull();
  client.setQueryData<UserSettingsDTO>(USER_SETTINGS_QK, (now) => now && { ...now, welcomeCompletedAt: new Date(2026, 5, 3, 9).toISOString() });
  await settle();
  expect(screen.getByRole("status")).toHaveTextContent("Make Home yours");
});

it("offers to pin a report opened twice, unless something is pinned", async () => {
  const { client } = show({ reportOpens: { "report.a": 1 } }, <Place id="pin-report" report="report.a" />);
  opened.mockResolvedValue({
    status: ActionStatus.SUCCESS,
    data: partialMock<UserSettingsDTO>({ dismissedHints: [], reportOpens: { "report.a": 2 } }),
  });
  await settle();
  expect(screen.queryByRole("status")).toBeNull();
  client.setQueryData<UserSettingsDTO>(USER_SETTINGS_QK, (now) => now && { ...now, reportPins: ["report.b"] });
  await act(async () => noteReportOpened("report.a"));
  await settle();
  expect(screen.queryByRole("status")).toBeNull();
  client.setQueryData<UserSettingsDTO>(USER_SETTINGS_QK, (now) => now && { ...now, reportPins: [] });
  await settle();
  expect(screen.getByRole("status")).toHaveTextContent("Keep it on top");
});

it("stays while the words it says change under it", async () => {
  const { again } = show({}, <Place id="log-in-as" name="Peter" />);
  await settle();
  again(<Place id="log-in-as" name="Lena" />);
  await settle();
  expect(screen.getByRole("status")).toHaveTextContent("See noddo the way Lena does");
});
