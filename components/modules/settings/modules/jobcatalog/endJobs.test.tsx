import type { ReactNode } from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ConflictError } from "@/components/clients/exceptions";
import { REFERENCE_OPTIONS_QK } from "@/components/hooks/useReferenceOptions";
import { holidayKeys } from "@/components/modules/publicHolidays/data";
import type { JobFamily, JobRole } from "@/models/job";
import { FamilyActions } from "./FamilyActions";
import { RoleActions } from "./RoleActions";

const mockPush = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ push: mockPush }) }));
jest.mock("next-intl/server", () => ({ getLocale: () => Promise.resolve("en") }));
jest.mock("@/components/auth/useAccess", () => ({ useAccess: () => ({ access: {} }) }));
jest.mock("@/models/access", () => ({ ...jest.requireActual("@/models/access"), canAccess: () => true }));
const mockPost = jest.fn();
jest.mock("@/api/clients/hrisApiClient/hrisApiClient", () => ({ hrisApiClient: { post: (...sent: unknown[]) => mockPost(...sent) } }));
jest.mock("./useJobMoveTargets", () => ({ useJobMoveTargets: () => ({ options: [] }) }));
jest.mock("@/components/modules/archive", () => ({ useRestoreAsking: () => ({ start: jest.fn(), isPending: false, dialog: null }) }));
const mockRefused = jest.fn();
jest.mock("@/components/modules/settings/shared/EndPlace", () => ({
  EndPlace: ({ ending, onEndAction }: { ending: string; onEndAction: () => Promise<void> }) => (
    <button type="button" onClick={() => void onEndAction().catch((error: unknown) => mockRefused(error))}>{`confirm ${ending}`}</button>
  ),
}));

const family = { id: "u", name: "Engineering", archived: false, jobs: [], assignedUsersCount: 0 } as JobFamily;
const role = { id: "u", name: "Designer", archived: false, people: 0, familyId: null, familyName: null, positions: [] } as JobRole;
const ends = {
  "a family": { page: <FamilyActions family={family} />, path: "/job-families/u", word: "family" },
  "a job": { page: <RoleActions role={role} />, path: "/job-roles/u", word: "job" },
};

const CATALOGUE = [["JOB_FAMILIES"], ["JOB_LEVEL_LADDER"], [REFERENCE_OPTIONS_QK, "jobs"], [REFERENCE_OPTIONS_QK, "levels"]];
const OTHERS = [["departments", "tree"], [REFERENCE_OPTIONS_QK, "departments"], holidayKeys.way()];
let client: QueryClient;
const end = async (page: ReactNode, action: "Archive" | "Delete", word: string) => {
  client = new QueryClient();
  [...CATALOGUE, ...OTHERS].forEach((key) => client.setQueryData(key, []));
  render(<QueryClientProvider client={client}>{page}</QueryClientProvider>);
  fireEvent.keyDown(screen.getByRole("button", { name: /actions/i }), { key: "Enter" });
  fireEvent.click(await screen.findByRole("menuitem", { name: `${action} ${word}` }));
  await act(async () => void fireEvent.click(screen.getByText(`confirm ${action.toLowerCase()}`)));
};
const isOld = (key: readonly unknown[]) => client.getQueryState(key)?.isInvalidated;

beforeEach(() => {
  jest.clearAllMocks();
  mockPost.mockResolvedValue(undefined);
});

describe.each(Object.entries(ends))("ending %s", (what, { page, path, word }) => {
  it.each(["Archive", "Delete"] as const)("%s: the catalogue is read again, nothing else is", async (action) => {
    await end(page, action, word);
    expect(mockPost).toHaveBeenCalledWith(`${path}/${action.toLowerCase()}`);
    CATALOGUE.forEach((key) => expect([key, isOld(key)]).toEqual([key, true]));
    OTHERS.forEach((key) => expect([key, isOld(key)]).toEqual([key, false]));
    expect(mockPush).toHaveBeenCalledTimes(what === "a job" && action === "Delete" ? 1 : 0);
  });

  it("a refused deletion says why, stays, and reads the catalogue again", async () => {
    mockPost.mockRejectedValue(new ConflictError("People hold it."));
    await end(page, "Delete", word);
    expect(mockRefused).toHaveBeenCalledWith(expect.objectContaining({ name: "ActionError" }));
    expect(mockPush).not.toHaveBeenCalled();
    CATALOGUE.forEach((key) => expect([key, isOld(key)]).toEqual([key, true]));
  });
});
