/** A list that could not be read says so and offers to try again: "nobody" and "nothing" are answers, a failure is not one. */
import * as React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { HandbookPagePicker } from "@/components/modules/hub/document/HandbookPagePicker";
import { HubSearchBox } from "@/components/modules/hub/shared/HubSearchBox";
import { SyncPeople } from "@/components/modules/identity/components/sso/SyncPeople";
import { WhoPicker } from "@/components/modules/lifecycle/linkPage/WhoPicker";
import { SignerPicker } from "@/components/modules/settings/modules/documentTemplates/editor/SignerPicker";
import { LeaveWindow } from "@/components/modules/settings/modules/documentTemplates/editor/questionWindows";
import { DocumentTemplatesContainer } from "@/components/modules/settings/modules/documentTemplates/list/DocumentTemplatesContainer";
import { HowFields } from "@/components/modules/settings/modules/time/timeOff/timeOffPolicies/components/PolicyDetailContainer/approval/HowFields";
import { identityConnection } from "./fixtures/identityConnection";

/** What the server answers by address, whatever is asked after the `?`; anything else fails, and an archive always. */
let answers: Record<string, unknown> = {};
const answer = async (path: string) => {
  const [address, asked] = path.split("?");
  if (asked === "archived=true" || !(address in answers)) throw new Error("the server is down");
  return answers[address];
};
jest.mock("@/components/providers/AppDataProvider", () => ({
  useAppDataContext: () => ({ internalApiClient: { get: (path: string) => answer(path), query: (path: string) => answer(path) } }),
}));
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({
  useCurrentUser: () => ({ userId: "reader", impersonating: false }),
  useOptionalCurrentUserId: () => "reader",
}));
// Its actions reach the server's own modules, which a browser's test cannot load.
jest.mock("@/components/modules/settings/modules/documentTemplates/actions", () => ({}));
jest.mock("next/navigation", () => ({
  useRouter: () => ({ push: () => undefined, replace: () => undefined }),
  usePathname: () => "/",
  useSearchParams: () => new URLSearchParams(),
}));

const show = (ui: React.ReactElement) =>
  render(<QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>{ui}</QueryClientProvider>);
const nothing = () => undefined;
const nobody = { items: [], nextCursor: null, summary: { total: 0 } };

beforeEach(() => {
  answers = {};
});

type Case = { name: string; ui: React.ReactElement; open?: () => void; empty: string | RegExp; path: string; none: unknown };

const type = (name: string, value: string) => () => {
  const field = screen.getByLabelText(name, { selector: "input" });
  fireEvent.focus(field);
  fireEvent.change(field, { target: { value } });
};

const CASES: Case[] = [
  {
    name: "who a link page names", path: "/segments/resolve", none: nobody, empty: "No one found",
    ui: <WhoPicker roles={[]} onPick={nothing} onClose={nothing} aria-label="Who" />,
  },
  {
    name: "who signs a template", path: "/segments/resolve", none: nobody, empty: /zzz/, open: type("Who signs here", "zzz"),
    ui: <SignerPicker signers={[]} onPick={nothing} />,
  },
  {
    name: "who approves time off", path: "/segments/resolve", none: nobody, empty: "No one found. Try a different word.",
    open: () => {
      fireEvent.click(screen.getByRole("button", { name: "Add a person" }));
      type("Find a person", "zzz")();
    },
    ui: <HowFields value={{ required: true, mode: "SEQUENTIAL", count: 1, approvers: [] }} onChange={nothing} people={{}} />,
  },
  { name: "the handbook's pages", path: "/hub/handbook", none: { sections: [] }, empty: "No pages found", ui: <HandbookPagePicker onPick={nothing} /> },
  { name: "the hub's search", path: "/hub/search", none: { pages: [], posts: [] }, empty: /zzz/, open: type("Search", "zzz"), ui: <HubSearchBox placeholder="Search" compact /> },
  {
    name: "the provider's tokens", path: "/settings/identity/scim-tokens", none: [], empty: "No tokens yet.",
    ui: <SyncPeople c={identityConnection({ scimEnabled: true })} />,
  },
];

it.each(CASES.map((one) => [one.name, one] as const))("%s", async (_name, { ui, open, empty, path, none }) => {
  show(ui);
  open?.();
  // What was typed is asked for only when the typing stops.
  if (open) await act(async () => void (await new Promise((done) => setTimeout(done, 350))));
  const again = await screen.findByRole("button", { name: /retry|try again/i });
  expect(screen.queryByText(empty)).not.toBeInTheDocument();

  answers = { [path]: none };
  fireEvent.click(again);
  expect(await screen.findByText(empty)).toBeInTheDocument();
  expect(screen.queryByRole("button", { name: /retry|try again/i })).not.toBeInTheDocument();
});

it.each(["archive", "delete"] as const)("a template's %s window says when it could not check what would pause", async (kind) => {
  show(<LeaveWindow kind={kind} id="t1" name="Contract" onRun={async () => null} onClose={nothing} />);
  expect(await screen.findByText("We couldn’t check which flows send it. Any that do will be paused.")).toBeInTheDocument();
});

it("the templates page keeps its list while the archive could not be read, and does not greet a newcomer", async () => {
  answers = { "/documents/templates": [], "/documents/templates/imports": [], "/documents/categories": [] };
  show(<DocumentTemplatesContainer />);
  expect(await screen.findByText("No active templates")).toBeInTheDocument();
  expect(screen.queryByText("You have no document templates yet")).not.toBeInTheDocument();
});
