import type { ReactNode } from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ActionStatus } from "@/components/models/ActionStatus";
import type { HubSettings } from "@/models/hub";
import { updateHubSettingsAction } from "../actions";
import { SettingsContainer } from "./SettingsContainer";

const saved: HubSettings = {
  version: 3,
  handbook: { reminderDaysBefore: 3, notifyManagerOnMiss: false, onboardingTask: true },
  celebrations: { enabled: true, birthdays: true, anniversaries: true, joiners: false },
};

let mockSaved = saved;

jest.mock("next/navigation", () => ({ useRouter: () => ({ push: jest.fn() }), usePathname: () => "/hub/manage/settings" }));
jest.mock("../actions", () => ({ updateHubSettingsAction: jest.fn() }));
jest.mock("../hooks", () => ({
  hubQueryKeys: { settings: ["HUB", "MANAGE", "SETTINGS"] },
  useHubSettings: () => ({ data: mockSaved, refetch: async () => ({}), isLoading: false, isError: false }),
}));
jest.mock("./ManageFrame", () => ({ ManageFrame: ({ children }: { children: ReactNode }) => <>{children}</> }));

const update = jest.mocked(updateHubSettingsAction);
const open = () => render(<QueryClientProvider client={new QueryClient()}><SettingsContainer /></QueryClientProvider>);
const flip = (name: string | RegExp) => fireEvent.click(screen.getByRole("switch", { name }));
const save = () => fireEvent.click(screen.getByRole("button", { name: "Save" }));

describe("Hub settings", () => {
  beforeEach(() => {
    mockSaved = saved;
    update.mockReset().mockResolvedValue({ status: ActionStatus.SUCCESS, data: saved });
  });

  it("sends nothing until Save, then only what changed", async () => {
    open();
    flip("Tell the manager");
    flip("New joiners");
    expect(update).not.toHaveBeenCalled();
    expect(screen.getByText(/^You have unsaved changes/)).toBeInTheDocument();
    save();
    await waitFor(() => expect(update).toHaveBeenCalledWith({ notifyManagerOnMiss: true, celebrateJoiners: true, version: 3 }));
  });

  it("has nothing to save once a change is taken back", () => {
    open();
    flip(/^Birthdays/);
    flip(/^Birthdays/);
    expect(screen.getByText(/^All changes are saved./)).toBeInTheDocument();
    save();
    expect(update).not.toHaveBeenCalled();
  });

  it("puts the change over what somebody else saved first, and saves it on their version", async () => {
    update.mockImplementationOnce(async () => {
      mockSaved = { ...saved, version: 4, celebrations: { enabled: true, birthdays: true, anniversaries: true, joiners: true } };
      return { status: ActionStatus.ERROR, code: "E00409", errorMessage: "Refused" };
    });
    open();
    flip("Tell the manager");
    save();
    expect(await screen.findByText("Somebody else saved this page. Your changes are kept below.")).toBeInTheDocument();
    expect(screen.queryByText("Refused")).toBeNull();
    expect(screen.getByRole("switch", { name: "New joiners" })).toBeChecked();
    save();
    await waitFor(() => expect(update).toHaveBeenLastCalledWith({ notifyManagerOnMiss: true, version: 4 }));
  });

  it("keeps the change and says why when the save is refused", async () => {
    update.mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "You can't change this" });
    open();
    flip(/^Birthdays/);
    save();
    expect(await screen.findByText("You can't change this")).toBeInTheDocument();
    expect(screen.getByRole("switch", { name: /^Birthdays/ })).not.toBeChecked();
  });
});
