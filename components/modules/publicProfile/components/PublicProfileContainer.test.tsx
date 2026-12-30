import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { ActionStatus } from "@/components/models/ActionStatus";
import { showSuccess } from "@/lib/errors/errorToast";
import { fallbackErrorMessage } from "@/lib/errors/errorMessages";
import type { PublicProfile } from "@/models/publicProfile";
import { partialMock } from "@/test/types";
import { deleteNameRecordingAction, updatePublicProfileAction } from "../actions";
import { publicProfileQueryKeys } from "../hooks";
import { PublicProfileContainer } from "./PublicProfileContainer";

jest.mock("../actions", () => ({
  deleteNameRecordingAction: jest.fn(), updatePublicProfileAction: jest.fn(), uploadNameRecordingAction: jest.fn(),
}));
const mockGet = jest.fn();
const mockClient = { internalApiClient: { get: (path: string) => mockGet(path) } };
jest.mock("@/components/providers/AppDataProvider", () => ({ useAppDataContext: () => mockClient }));
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({ useCurrentUser: () => ({ userId: "u1" }) }));
jest.mock("@/components/providers/CompanyDataProvider/CompanyDataProvider", () => ({ useCompanyData: () => ({ company: { name: "Acme" } }) }));
jest.mock("@/components/modules/firstRun/hooks", () => ({ useUserSettings: () => ({ data: undefined }) }));
jest.mock("@/components/modules/organization/modules/profile/context/ProfileEditGuard", () => {
  const setDirty = jest.fn();
  return { useProfileEditGuard: () => ({ setDirty }) };
});
jest.mock("@/lib/errors/errorToast", () => ({ showSuccess: jest.fn() }));
jest.mock("@/components/modules/languages", () => ({ ...jest.requireActual("@/components/modules/languages/languageRow"), LanguagesEditor: () => null, SpeaksColumn: () => null }));
jest.mock("./edit", () => ({
  NameRecordingField: ({ onRemove }: { onRemove: () => void }) => <button type="button" onClick={onRemove}>Remove recording</button>,
  CityPicker: () => null, LinksEditor: () => null, SkillPicker: () => null,
}));

let served: PublicProfile;
const draw = async () => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(<QueryClientProvider client={client}><PublicProfileContainer userId="u1"/></QueryClientProvider>);
  fireEvent.click(await screen.findByRole("button", { name: "Edit" }));
  return client;
};
const type = (value: string) => fireEvent.change(screen.getByLabelText("About"), { target: { value } });
const save = () => fireEvent.click(screen.getByRole("button", { name: "Save" }));

describe("PublicProfileContainer — Save", () => {
  beforeEach(() => {
    jest.clearAllMocks();
    served = partialMock<PublicProfile>({
      id: "u1", firstName: "Ann", lastName: "Berg", about: "Draws forms.",
      nameRecording: { contentType: "audio/webm", durationMs: 2100 }, editable: ["about", "nameRecording"],
    });
    mockGet.mockImplementation((path: string) => Promise.resolve(path.endsWith("/public-profile") ? served : []));
  });

  it("says so, lets go of the button and keeps the draft when the save never comes back", async () => {
    jest.mocked(updatePublicProfileAction).mockRejectedValue(new TypeError("Failed to fetch"));
    await draw();
    type("Draws maps.");
    save();

    expect(await screen.findByText(fallbackErrorMessage())).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Save" })).toBeEnabled();
    expect(screen.getByLabelText("About")).toHaveValue("Draws maps.");
  });

  it("takes no typing while it saves, which the re-read would drop", async () => {
    let answer!: (result: { status: ActionStatus }) => void;
    jest.mocked(updatePublicProfileAction).mockReturnValue(new Promise((resolve) => { answer = resolve; }) as never);
    await draw();
    type("Draws maps.");
    save();
    await waitFor(() => expect(screen.getByLabelText("About").closest("[inert]")).not.toBeNull());
    await act(async () => answer({ status: ActionStatus.SUCCESS }));
    await waitFor(() => expect(showSuccess).toHaveBeenCalled());
  });

  it("does not send a saved recording again when the rest was refused", async () => {
    jest.mocked(deleteNameRecordingAction).mockImplementation(async () => {
      served = { ...served, nameRecording: null };
      return { status: ActionStatus.SUCCESS } as never;
    });
    jest.mocked(updatePublicProfileAction)
      .mockResolvedValueOnce({ status: ActionStatus.ERROR, errorMessage: "Too long." } as never)
      .mockResolvedValue({ status: ActionStatus.SUCCESS } as never);
    await draw();
    fireEvent.click(screen.getByRole("button", { name: "Remove recording" }));
    type("Draws maps.");
    expect(screen.getByText("2 changes")).toBeInTheDocument();
    save();

    expect(await screen.findByText("Too long.")).toBeInTheDocument();
    // What is left to save, or to discard, is only the refused part.
    expect(screen.getByLabelText("About")).toHaveValue("Draws maps.");
    save();
    await waitFor(() => expect(showSuccess).toHaveBeenCalled());
    expect(deleteNameRecordingAction).toHaveBeenCalledTimes(1);
    expect(updatePublicProfileAction).toHaveBeenCalledTimes(2);
  });

  it("keeps the open edit when a re-read fails", async () => {
    const client = await draw();
    type("Draws maps.");
    mockGet.mockRejectedValue(new Error("down"));
    await act(async () => {
      await client.invalidateQueries({ queryKey: publicProfileQueryKeys.person("u1") });
      // The query tells its readers on the next tick.
      await new Promise((resolve) => setTimeout(resolve, 0));
    });
    expect(client.getQueryState(publicProfileQueryKeys.person("u1"))?.status).toBe("error");
    expect(screen.getByLabelText("About")).toHaveValue("Draws maps.");
  });
});
