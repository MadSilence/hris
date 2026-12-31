import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";

import type { WelcomeDTO } from "@/api/modules/firstRun/dto";
import type { UserSettingsDTO } from "@/api/modules/userSettings/dto";
import { ActionStatus } from "@/components/models/ActionStatus";
import { AttributeType, type Attribute } from "@/models/attribute";
import { partialMock } from "@/test/types";
import { WelcomeContainer } from "./WelcomeContainer";

const completeWelcomeAction = jest.fn();
const updateUserSettingsAction = jest.fn();
const issueAvatarUploadTokenAction = jest.fn();
const uploadUserAvatarAction = jest.fn();
const updateUserAction = jest.fn();
const invalidateQueries = jest.fn();
const refreshPage = jest.fn();
let mockWide = true;
let mockPerson: WelcomeDTO;
let mockSettings: UserSettingsDTO;
let mockGroups: { attributes: Attribute[] }[] = [];

jest.mock("next/navigation", () => ({ useRouter: () => ({ refresh: refreshPage }) }));
jest.mock("qrcode", () => ({ toDataURL: async (url: string) => `data:${url}` }));
jest.mock("@/components/ui/SearchableSelect", () => jest.requireActual("@/test/searchableSelectMock"));
jest.mock("@/components/modules/firstRun/actions", () => ({
  completeWelcomeAction: () => completeWelcomeAction(),
  issueAvatarUploadTokenAction: () => issueAvatarUploadTokenAction(),
}));
jest.mock("@/components/modules/userSettings/actions", () => ({
  updateUserSettingsAction: (...args: unknown[]) => updateUserSettingsAction(...args),
}));
jest.mock("@/components/modules/organization/modules/profile/actions/uploadUserAvatarAction", () => ({
  uploadUserAvatarAction: (...args: unknown[]) => uploadUserAvatarAction(...args),
}));
jest.mock("@/components/modules/organization/modules/profile/actions/updateUserAction", () => ({
  updateUserAction: (...args: unknown[]) => updateUserAction(...args),
}));
jest.mock("@/components/providers/CurrentUserProvider/CurrentUserProvider", () => ({
  useCurrentUser: () => ({ userId: "user-1" }),
}));
jest.mock("@/components/modules/settings/modules/attributes/hooks/AttributeGroup/useAttributeGroups", () => ({
  useAttributeGroups: () => ({ data: mockGroups, isLoading: false }),
}));
jest.mock("@/components/modules/firstRun/hooks", () => ({
  WELCOME_QK: ["WELCOME"],
  useClock: () => new Date("2026-12-30T16:26:00Z"),
  useWideScreen: () => mockWide,
  useWelcome: () => ({ data: mockPerson, isLoading: false, error: null }),
}));
jest.mock("@/components/modules/userSettings/hooks", () => ({
  USER_SETTINGS_QK: ["USER_SETTINGS"],
  useUserSettings: () => ({ data: mockSettings, isLoading: false }),
}));
jest.mock("@tanstack/react-query", () => ({
  useQueryClient: () => ({ invalidateQueries: (...args: unknown[]) => invalidateQueries(...args), setQueryData: jest.fn() }),
}));

const languages = partialMock<Attribute>({
  id: "langs", name: "Languages", systemKey: "LANGUAGES", type: AttributeType.OBJECT, sortOrder: 0, options: [],
});
const shirt = partialMock<Attribute>({ id: "shirt", name: "Shirt size", type: AttributeType.TEXT, sortOrder: 1, options: [] });
const field = (id: string) => partialMock<WelcomeDTO["fields"][number]>({ id });

const view = () => <WelcomeContainer company={{ name: "Acme", logoUrl: null }} />;
const press = async (name: string) => act(async () => { fireEvent.click(screen.getByRole("button", { name })); });
const card = () => within(screen.getByRole("region"));
const cardSays = (label: string) => card().getByText(label).nextElementSibling?.textContent;
const pickFile = (file: File) =>
  act(async () => { fireEvent.change(document.querySelector("input[type='file']")!, { target: { files: [file] } }); });
const png = (size: number) => {
  const file = new File(["x"], "me.png", { type: "image/png" });
  Object.defineProperty(file, "size", { value: size });
  return file;
};

beforeEach(() => {
  jest.resetAllMocks();
  mockWide = true;
  mockPerson = {
    fields: ["sys:preferred_name", "sys:pronouns", "sys:date_of_birth", "attr:langs", "attr:shirt"].map(field),
    values: {},
    firstName: "Anna",
    preferredName: null,
    lastName: "Parker",
    avatarUrl: null,
    jobName: "Product designer",
    department: "Design",
    completed: false,
  };
  mockSettings = partialMock<UserSettingsDTO>({ timeZone: "Europe/Vilnius", companyTimeZone: "Europe/Warsaw", language: null, companyLanguage: "en" });
  mockGroups = [{ attributes: [languages, shirt] }];
  completeWelcomeAction.mockResolvedValue({ status: ActionStatus.SUCCESS });
  updateUserAction.mockResolvedValue({ status: ActionStatus.SUCCESS });
  updateUserSettingsAction.mockResolvedValue({ status: ActionStatus.SUCCESS });
  uploadUserAvatarAction.mockResolvedValue({ status: ActionStatus.SUCCESS });
  issueAvatarUploadTokenAction.mockResolvedValue({ status: ActionStatus.SUCCESS, data: { token: "one", expiresInSeconds: 30 } });
  invalidateQueries.mockResolvedValue(undefined);
});

/** The first login, read through the real catalogue. */
describe("WelcomeContainer", () => {
  it("greets by name with one button, and nothing about logging in next time or steps", async () => {
    render(view());
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Hi, Anna!Glad you’re here");
    expect(screen.getAllByRole("button")).toHaveLength(1);

    await press("Let’s go");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Add your photo");
    expect(screen.queryByText(/Step 1/)).not.toBeInTheDocument();
    expect(screen.queryByText(/password/)).not.toBeInTheDocument();
  });

  it("the card shows the job and the department, and leaves out what is not there", async () => {
    const { rerender } = render(view());
    await press("Let’s go");
    expect(card().getByText("Product designer · Design")).toBeInTheDocument();

    mockPerson = { ...mockPerson, department: null };
    rerender(view());
    expect(card().getByText("Product designer")).toBeInTheDocument();
  });

  it("asks only the name and the languages; the rest, the birthday among it, waits in Finish your profile", async () => {
    render(view());
    await press("Let’s go");
    await press("Keep my initials");

    expect(screen.getByLabelText("Preferred name")).toBeInTheDocument();
    expect(screen.getByLabelText("Languages you speak")).toBeInTheDocument();
    expect(screen.queryByLabelText("Date of birth")).not.toBeInTheDocument();
    expect(card().queryByText("Birthday")).not.toBeInTheDocument();
    expect(screen.queryByText("Shirt size")).not.toBeInTheDocument();
    expect(screen.queryByText("Pronouns")).not.toBeInTheDocument();
    expect(card().getByText("AP")).toBeInTheDocument();
  });

  it("the card fills in as the person types, and Next saves what changed", async () => {
    render(view());
    await press("Let’s go");
    await press("Keep my initials");
    fireEvent.focus(screen.getByLabelText("Preferred name"));
    fireEvent.change(screen.getByLabelText("Preferred name"), { target: { value: "Annie" } });

    expect(card().getByRole("heading", { name: "Annie Parker" })).toBeInTheDocument();
    expect(cardSays("Goes by")).toBe("Annie");
    expect(card().getByText("Annie").closest("div")).toHaveAttribute("data-lit", "true");

    await press("Next");
    expect(updateUserAction).toHaveBeenCalledWith({ userId: "user-1", preferredName: "Annie" });
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("All set, Annie!See you inside");
  });

  it("a language is saved with no level, and one that has a level keeps it", async () => {
    mockPerson.values = { "attr:langs": [{ language: "Spanish", level: "NATIVE_OR_BILINGUAL" }] };
    render(view());
    await press("Let’s go");
    await press("Keep my initials");
    fireEvent.click(screen.getByLabelText("Languages you speak"));
    fireEvent.change(screen.getByLabelText("Languages you speak"), { target: { value: "Lithuan" } });
    // The typed letters are bold, so the row is read by its text.
    fireEvent.click(screen.getAllByRole("option").find((row) => row.textContent?.startsWith("Lithuanian"))!);

    expect(cardSays("Languages")).toBe("Spanish, Lithuanian");
    await press("Next");
    expect(updateUserAction).toHaveBeenCalledWith({
      userId: "user-1",
      attributes: { langs: [{ language: "Spanish", level: "NATIVE_OR_BILINGUAL" }, { language: "Lithuanian" }] },
    });
  });

  it("a birthday already known is on the card, without the year", async () => {
    mockPerson.values = { "sys:date_of_birth": "1996-03-14" };
    render(view());
    await press("Let’s go");
    expect(cardSays("Birthday")).toBe("14 March");
  });

  it("a save that failed keeps the step and what was typed", async () => {
    updateUserAction.mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "No", fieldErrors: { preferredName: "Not this one" } });
    render(view());
    await press("Let’s go");
    await press("Keep my initials");
    fireEvent.change(screen.getByLabelText("Preferred name"), { target: { value: "Annie" } });
    await press("Next");

    expect(screen.getByText("Not this one")).toBeInTheDocument();
    expect(screen.getByLabelText("Preferred name")).toHaveValue("Annie");
    expect(completeWelcomeAction).not.toHaveBeenCalled();
  });

  it("with nothing to ask, the photo leads to All set, whose card has only what is known", async () => {
    mockPerson.fields = [];
    render(view());
    await press("Let’s go");
    await press("Keep my initials");

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("All set, Anna!");
    expect(card().queryByText("Goes by")).not.toBeInTheDocument();
    expect(cardSays("Local time")).toBe("18:26, Vilnius");
  });

  it("the welcome is over when All set opens, once; if that cannot be recorded, it does not open", async () => {
    mockPerson.fields = [];
    completeWelcomeAction.mockResolvedValueOnce({ status: ActionStatus.ERROR, errorMessage: "No" });
    render(view());
    await press("Let’s go");
    await press("Keep my initials");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Add your photo");

    await press("Keep my initials");
    await press("Back");
    await press("Keep my initials");
    expect(screen.getByRole("button", { name: "Go to Home" })).toBeInTheDocument();
    expect(completeWelcomeAction).toHaveBeenCalledTimes(2);
  });
});

describe("the welcome's photo", () => {
  it("on a computer shows the code at once, and a new one when its time is up", async () => {
    jest.useFakeTimers({ doNotFake: ["setImmediate", "queueMicrotask", "nextTick"] });
    try {
      render(view());
      await press("Let’s go");
      expect(screen.getByAltText("A code to scan with your phone")).toHaveAttribute("src", expect.stringContaining("token=one"));

      issueAvatarUploadTokenAction.mockResolvedValue({ status: ActionStatus.SUCCESS, data: { token: "two", expiresInSeconds: 30 } });
      await act(async () => { await jest.advanceTimersByTimeAsync(30_000); });
      expect(screen.getByAltText("A code to scan with your phone")).toHaveAttribute("src", expect.stringContaining("token=two"));
      expect(screen.queryByText(/expired/)).not.toBeInTheDocument();
    } finally {
      jest.useRealTimers();
    }
  });

  it("notices the photo that came from the phone, and asks for no more codes", async () => {
    const { rerender } = render(view());
    await press("Let’s go");
    mockPerson = { ...mockPerson, avatarUrl: "/photo.jpg" };
    rerender(view());

    expect(await screen.findByText("It came from your phone. You can change it any time")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Your photo is in");
    expect(screen.queryByAltText("A code to scan with your phone")).not.toBeInTheDocument();
    expect(issueAvatarUploadTokenAction).toHaveBeenCalledTimes(1);
  });

  it("a photo that was there before the welcome was read did not come from the phone", async () => {
    const person = { ...mockPerson, avatarUrl: "/photo.jpg" };
    mockPerson = undefined as unknown as WelcomeDTO;
    const { rerender } = render(view());
    mockPerson = person;
    rerender(view());
    await press("Let’s go");

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Your photo is in");
    expect(screen.queryByText("It came from your phone. You can change it any time")).not.toBeInTheDocument();
  });

  it("a file chosen here does not claim to come from the phone", async () => {
    const { rerender } = render(view());
    await press("Let’s go");
    invalidateQueries.mockImplementation(async () => { mockPerson = { ...mockPerson, avatarUrl: "/photo.jpg" }; });
    await pickFile(png(1000));
    rerender(view());

    expect(screen.getByText("You can change it any time")).toBeInTheDocument();
    await press("Choose another");
    // The one that is in stays: the step can be left with it.
    expect(screen.getByRole("button", { name: "Next" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Keep my initials" })).not.toBeInTheDocument();
  });

  it("a photo over 5 MB is refused before it is sent", async () => {
    render(view());
    await press("Let’s go");
    await pickFile(png(6 * 1024 * 1024));

    expect(screen.getByText("This photo is over 5 MB. Pick a smaller one")).toBeInTheDocument();
    expect(uploadUserAvatarAction).not.toHaveBeenCalled();
  });

  it("on a phone the ring is the button, no code is asked for, and a failed upload says Try again in it", async () => {
    mockWide = false;
    uploadUserAvatarAction.mockRejectedValue(new TypeError("Failed to fetch"));
    render(view());
    await press("Let’s go");
    expect(screen.queryByText("From your phone")).not.toBeInTheDocument();
    expect(issueAvatarUploadTokenAction).not.toHaveBeenCalled();
    expect(card().getByRole("button", { name: "Choose a photo" })).toBeInTheDocument();

    await pickFile(png(1000));
    expect(card().getByRole("button", { name: "Try again" })).toBeEnabled();
    expect(screen.getByText("Couldn’t upload the photo")).toBeInTheDocument();
  });
});

describe("the welcome's time and language", () => {
  const openWindow = async () => {
    render(view());
    await press("Let’s go");
    await press("Keep my initials");
    fireEvent.change(screen.getByLabelText("Preferred name"), { target: { value: "Annie" } });
    await press("Change time or language");
    return within(await screen.findByRole("dialog"));
  };

  it("a zone guessed from the browser is not saved until the person changes it", async () => {
    mockSettings = { ...mockSettings, timeZone: null };
    const dialog = await openWindow();
    await act(async () => { fireEvent.click(dialog.getByRole("button", { name: "Save" })); });

    expect(updateUserSettingsAction).not.toHaveBeenCalled();
  });

  it("a new zone moves the clock on the page and on the card", async () => {
    const dialog = await openWindow();
    fireEvent.change(dialog.getByLabelText("Time zone"), { target: { value: "Europe/London" } });
    expect(dialog.getByText("It’s 16:26 there now")).toBeInTheDocument();
    await act(async () => { fireEvent.click(dialog.getByRole("button", { name: "Save" })); });

    expect(updateUserSettingsAction).toHaveBeenCalledWith({ timeZone: "Europe/London", clearTimeZone: false });
    await waitFor(() => expect(screen.getByText("16:26 in London")).toBeInTheDocument());
    expect(cardSays("Local time")).toBe("16:26, London");
    expect(refreshPage).not.toHaveBeenCalled();
  });

  it("a new language is applied at once and what was typed stays", async () => {
    const dialog = await openWindow();
    fireEvent.change(dialog.getByLabelText("Language"), { target: { value: "de" } });
    await act(async () => { fireEvent.click(dialog.getByRole("button", { name: "Save" })); });

    expect(updateUserSettingsAction).toHaveBeenCalledWith({ language: "de" });
    expect(refreshPage).toHaveBeenCalled();
    expect(screen.getByLabelText("Preferred name")).toHaveValue("Annie");
  });
});
