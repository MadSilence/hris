import { fireEvent, render, screen, waitFor } from "@testing-library/react";

import type { SignInOverviewDTO } from "@/api/modules/identity/services";
import { ActionStatus } from "@/components/models/ActionStatus";
import { AttributeType, type Attribute, type AttributeOption } from "@/models/attribute";
import { NONE_VALUE } from "@/models/select";
import { partialMock } from "@/test/types";
import { WelcomeContainer, type WelcomeReturn } from "./WelcomeContainer";

const completeWelcomeAction = jest.fn();
const updateUserSettingsAction = jest.fn();
const updateUserAction = jest.fn();
const invalidateQueries = jest.fn();
const post = jest.fn();
let mockFields: { id: string }[] = [];
let mockValues: Record<string, unknown> = {};
let mockGroups: { attributes: Attribute[] }[] = [];
let overview: SignInOverviewDTO;

jest.mock("@/components/ui/SearchableSelect", () => jest.requireActual("@/test/searchableSelectMock"));

jest.mock("@/components/modules/firstRun/actions", () => ({
  completeWelcomeAction: (...args: unknown[]) => completeWelcomeAction(...args),
  updateUserSettingsAction: (...args: unknown[]) => updateUserSettingsAction(...args),
  issueAvatarUploadTokenAction: jest.fn(),
}));

jest.mock("@/components/modules/organization/modules/profile/actions/uploadUserAvatarAction", () => ({
  uploadUserAvatarAction: jest.fn(),
}));

jest.mock("@/components/modules/organization/modules/profile/actions/updateUserAction", () => ({
  updateUserAction: (...args: unknown[]) => updateUserAction(...args),
}));

jest.mock("@/components/modules/identity/actions/personalSignInActions", () => ({
  setFirstPasswordAction: jest.fn(),
  removePasswordAction: jest.fn(),
  disconnectAccountAction: jest.fn(),
}));

jest.mock("@/components/modules/mfa/stepUp", () => ({
  withStepUp: <T,>(run: () => Promise<T>) => run(),
  withStepUpAction: <T,>(run: () => Promise<T>) => run(),
}));

jest.mock("@/components/providers/AppDataProvider", () => ({
  useAppDataContext: () => ({ internalApiClient: { get: jest.fn(), post: (...args: unknown[]) => post(...args) } }),
}));

jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({
  useCurrentUser: () => ({ userId: "user-1" }),
}));

jest.mock("@/components/modules/settings/modules/attributes/hooks/AttributeGroup/useAttributeGroups", () => ({
  useAttributeGroups: () => ({ data: mockGroups, isLoading: false }),
}));

jest.mock("@/components/modules/firstRun/hooks", () => ({
  WELCOME_QK: ["WELCOME"],
  USER_SETTINGS_QK: ["USER_SETTINGS"],
  useWelcome: () => ({
    data: { fields: mockFields, values: mockValues, firstName: "Jonathan", preferredName: "Jonas", lastName: "Berg", avatarUrl: null, completed: false },
    isLoading: false,
    error: null,
  }),
  useUserSettings: () => ({
    data: {
      timeZone: null,
      companyTimeZone: "Europe/Warsaw",
      language: null,
      companyLanguage: "en",
      welcomeCompletedAt: null,
    },
    isLoading: false,
  }),
}));

jest.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ invalidateQueries: (...args: unknown[]) => invalidateQueries(...args) }),
  useQuery: () => ({ data: overview }),
}));

const acme = { name: "Acme", logoUrl: null };
const show = (returned: WelcomeReturn = null) => render(<WelcomeContainer company={acme} returned={returned} />);

beforeEach(() => {
  completeWelcomeAction.mockReset();
  updateUserSettingsAction.mockReset();
  post.mockReset();
  updateUserAction.mockReset().mockResolvedValue({ status: ActionStatus.SUCCESS });
  invalidateQueries.mockReset().mockResolvedValue(undefined);
  mockFields = [];
  mockValues = {};
  mockGroups = [];
  overview = { hasPassword: true, accounts: [], offered: ["GOOGLE", "MICROSOFT"], passwordRemovable: false };
});

/** The welcome steps, read through the real catalogue. */
describe("WelcomeContainer", () => {
  it("greets by first name, and Let's go opens Log in faster next time when the company offers Google and Microsoft", () => {
    show();

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Hi, Jonas!Glad you’re here");
    fireEvent.click(screen.getByRole("button", { name: "Let’s go" }));

    expect(screen.getByRole("heading", { name: "Log in faster next time" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Connect Google" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Connect Microsoft" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Set a password instead" })).not.toBeInTheDocument();
  });

  it("Log in faster next time offers a password to somebody who has none", () => {
    overview = { hasPassword: false, accounts: [], offered: ["GOOGLE"], passwordRemovable: false };
    show();
    fireEvent.click(screen.getByRole("button", { name: "Let’s go" }));

    expect(screen.getByText("Connect Google and skip the password from now on.")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Set a password instead" })).toBeInTheDocument();
  });

  it("Connect starts the round trip back to the welcome", async () => {
    post.mockReturnValue(new Promise(() => {}));
    show();
    fireEvent.click(screen.getByRole("button", { name: "Let’s go" }));
    fireEvent.click(screen.getByRole("button", { name: "Connect Google" }));

    await waitFor(() => expect(post).toHaveBeenCalledWith("/auth/provider/person",
      { purpose: "CONNECT", provider: "GOOGLE", returnTo: "/welcome" }));
    expect(screen.getByRole("button", { name: "Taking you to Google…" })).toBeInTheDocument();
  });

  it("without providers, or with one already connected, Log in faster next time is skipped and the photo counts two steps", () => {
    overview = { hasPassword: true, accounts: [], offered: [], passwordRemovable: false };
    show();
    fireEvent.click(screen.getByRole("button", { name: "Let’s go" }));

    expect(screen.getByRole("heading", { name: "Add your photo" })).toBeInTheDocument();
    expect(screen.getByText("Step 1 of 2 · Profile")).toBeInTheDocument();
    expect(screen.getByText("Drag your photo here")).toBeInTheDocument();
    // No Continue until there is a photo.
    expect(screen.queryByRole("button", { name: "Continue" })).not.toBeInTheDocument();
  });

  it("back from the provider, it says which account and continues", () => {
    overview = {
      hasPassword: true,
      accounts: [{ provider: "GOOGLE", email: "jonas@gmail.test", connectedAt: "2026-11-13T10:00:00Z", lastUsedAt: null }],
      offered: ["GOOGLE", "MICROSOFT"],
      passwordRemovable: true,
    };
    show({ kind: "connected" });

    expect(screen.getByText("Connected as jonas@gmail.test.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    expect(screen.getByRole("heading", { name: "Add your photo" })).toBeInTheDocument();
  });

  it("an account somebody else here uses, and a provider that failed, each say so", () => {
    const { unmount } = show({ kind: "inUse", provider: "GOOGLE" });
    expect(screen.getByText("This Google account is already used by someone else at Acme. Try another one, or skip.")).toBeInTheDocument();
    unmount();

    show({ kind: "failed", provider: "MICROSOFT" });
    expect(screen.getByText("We couldn’t connect your Microsoft account. Try again, or skip.")).toBeInTheDocument();
  });

  it("the last step asks the time zone and the language — not the date format — and Finish saves only what changed", async () => {
    completeWelcomeAction.mockResolvedValue({ status: "SUCCESS" });
    updateUserSettingsAction.mockResolvedValue({ status: "SUCCESS" });
    overview = { hasPassword: true, accounts: [], offered: [], passwordRemovable: false };
    show();
    fireEvent.click(screen.getByRole("button", { name: "Let’s go" }));
    fireEvent.click(screen.getByRole("button", { name: "Skip" }));

    expect(screen.getByText("Step 2 of 2 · Preferences")).toBeInTheDocument();
    expect(screen.getByText("We’ve used Acme’s settings. Change them if they don’t fit you.")).toBeInTheDocument();
    expect(screen.queryByText("Date format")).not.toBeInTheDocument();
    expect(screen.getByLabelText("Language")).toHaveValue("en");
    // The time zone step: the company's zone, as the line above promises — never an empty "Select".
    expect(screen.getByLabelText("Time zone")).toHaveValue("Europe/Warsaw");

    // Every language is offered under its own name, whatever the page speaks.
    expect(screen.getByRole("option", { name: "Deutsch" })).toBeInTheDocument();
    expect(screen.getByRole("option", { name: "Українська" })).toBeInTheDocument();
    fireEvent.change(screen.getByLabelText("Time zone"), { target: { value: "Europe/London" } });
    fireEvent.click(screen.getByRole("button", { name: "Finish" }));

    await waitFor(() => expect(updateUserSettingsAction).toHaveBeenCalledWith({ timeZone: "Europe/London", clearTimeZone: false }));
    await waitFor(() => expect(completeWelcomeAction).toHaveBeenCalled());
  });

  it("Skip on the last step leaves without saving — skipping is an answer, not a postponement", async () => {
    completeWelcomeAction.mockResolvedValue({ status: "SUCCESS" });
    overview = { hasPassword: true, accounts: [], offered: [], passwordRemovable: false };
    show();
    fireEvent.click(screen.getByRole("button", { name: "Let’s go" }));
    fireEvent.click(screen.getByRole("button", { name: "Skip" }));
    fireEvent.click(screen.getByRole("button", { name: "Skip" }));

    await waitFor(() => expect(completeWelcomeAction).toHaveBeenCalled());
    expect(updateUserSettingsAction).not.toHaveBeenCalled();
  });

  it("saves only the answers that changed: a stored choice is neither sent back nor sent as its label", async () => {
    overview = { hasPassword: true, accounts: [], offered: [], passwordRemovable: false };
    mockFields = [{ id: "attr:size" }, { id: "attr:city" }];
    mockValues = { "attr:size": { id: "opt:o-1", label: "M" } };
    mockGroups = [{
      attributes: [
        partialMock<Attribute>({ id: "size", name: "Shirt size", type: AttributeType.SELECT, sortOrder: 0, options: [partialMock<AttributeOption>({ id: "o-1", value: "M" })] }),
        partialMock<Attribute>({ id: "city", name: "City", type: AttributeType.TEXT, sortOrder: 1, options: [] }),
      ],
    }];
    show();
    fireEvent.click(screen.getByRole("button", { name: "Let’s go" }));
    fireEvent.click(screen.getByRole("button", { name: /skip/i }));

    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Berlin" } });
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));

    await waitFor(() => expect(updateUserAction).toHaveBeenCalledWith({ userId: "user-1", attributes: { city: "Berlin" } }));
  });

  it("an answer cleared after it was saved is saved as cleared", async () => {
    overview = { hasPassword: true, accounts: [], offered: [], passwordRemovable: false };
    mockFields = [{ id: "sys:pronouns" }, { id: "attr:city" }];
    mockGroups = [{ attributes: [partialMock<Attribute>({ id: "city", name: "City", type: AttributeType.TEXT, sortOrder: 0, options: [] })] }];
    // The server: what is saved is what the next read of the welcome answers with.
    const stored: Record<string, unknown> = {};
    updateUserAction.mockImplementation(async (patch: { pronouns?: string; attributes: Record<string, unknown> }) => {
      stored["sys:pronouns"] = patch.pronouns;
      stored["attr:city"] = patch.attributes.city;
      return { status: ActionStatus.SUCCESS };
    });
    invalidateQueries.mockImplementation(async () => { mockValues = { ...stored }; });
    const answer = async (pronouns: string, city: string) => {
      fireEvent.change(screen.getByLabelText(/Pronouns/), { target: { value: pronouns } });
      fireEvent.change(screen.getAllByRole("textbox").at(-1)!, { target: { value: city } });
      fireEvent.click(screen.getByRole("button", { name: "Continue" }));
      await screen.findByLabelText("Time zone");
    };
    show();
    fireEvent.click(screen.getByRole("button", { name: "Let’s go" }));
    fireEvent.click(screen.getByRole("button", { name: "Skip" }));

    await answer("THEY", "Berlin");
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    await answer(NONE_VALUE, "");

    // One request each time, whatever kinds of field moved.
    expect(updateUserAction).toHaveBeenCalledTimes(2);
    expect(updateUserAction).toHaveBeenNthCalledWith(1, { userId: "user-1", pronouns: "THEY", attributes: { city: "Berlin" } });
    expect(updateUserAction.mock.lastCall[0].pronouns).toBe("");
    expect(updateUserAction.mock.lastCall[0].attributes.city).toBeFalsy();

    // Nothing moved since: Continue asks nothing of the server.
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));
    await screen.findByLabelText("Time zone");
    expect(updateUserAction).toHaveBeenCalledTimes(2);
  });

  it("a refused answer stays on the step, with the reason at its field", async () => {
    overview = { hasPassword: true, accounts: [], offered: [], passwordRemovable: false };
    mockFields = [{ id: "attr:city" }];
    mockGroups = [{ attributes: [partialMock<Attribute>({ id: "city", name: "City", type: AttributeType.TEXT, sortOrder: 0, options: [] })] }];
    updateUserAction.mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "No", fieldErrors: { "attributes.city": "Not this one" } });
    show();
    fireEvent.click(screen.getByRole("button", { name: "Let’s go" }));
    fireEvent.click(screen.getByRole("button", { name: "Skip" }));

    fireEvent.change(screen.getByRole("textbox"), { target: { value: "Berlin" } });
    fireEvent.click(screen.getByRole("button", { name: "Continue" }));

    expect(await screen.findByText("Not this one")).toBeInTheDocument();
    expect(screen.getByRole("textbox")).toHaveValue("Berlin");
  });

  it("gives every button an explicit type", () => {
    show();
    fireEvent.click(screen.getByRole("button", { name: "Let’s go" }));

    // A button whose job is not submitting must say so, or it inherits a default action from a form.
    for (const button of screen.getAllByRole("button")) {
      expect(button).toHaveAttribute("type");
    }
  });
});
