import * as React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClient, QueryClientProvider, useQuery } from "@tanstack/react-query";

import { ActionStatus } from "@/components/models/ActionStatus";
import { USER_SETTINGS_QK } from "@/components/modules/userSettings/hooks";
import { updateUserSettingsAction } from "@/components/modules/userSettings/actions";
import { setNotificationPreferenceAction } from "@/components/modules/notifications/actions/notificationActions";
import { getNotificationPreferencesQueryKey } from "@/lib/queryKeys/notifications";
import type { UserSettingsDTO } from "@/api/modules/userSettings/dto";
import type { NotificationPreference } from "@/models/notifications";
import { partialMock } from "@/test/types";
import { BirthdayPart } from "./BirthdayPart";
import { NotificationsPart } from "./NotificationsPart";
import { SavedProvider, useSavedMark } from "./sheet";

jest.mock("@/components/modules/userSettings/actions", () => ({ updateUserSettingsAction: jest.fn() }));
jest.mock("@/components/modules/notifications/actions/notificationActions", () => ({ setNotificationPreferenceAction: jest.fn() }));
jest.mock("@/components/modules/notifications/services/notificationsService", () => ({
  notificationsService: { listPreferences: () => new Promise(() => undefined) },
}));
const toastError = jest.fn();
jest.mock("sonner", () => ({ toast: { error: (...args: unknown[]) => toastError(...args) } }));

const save = jest.mocked(updateUserSettingsAction);
const setPreference = jest.mocked(setNotificationPreferenceAction);

const base = partialMock<UserSettingsDTO>({
  showBirthdayOnHome: true,
  showBirthYear: false,
  dailyEmail: true,
  digestHour: 8,
});

const Mark: React.FC = () => <output>{useSavedMark().flash ?? "none"}</output>;

const show = (
  Part: React.FC<{ settings: UserSettingsDTO }>,
  settings: UserSettingsDTO,
  preferences: NotificationPreference[] = [],
) => {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: Infinity } } });
  client.setQueryData(USER_SETTINGS_QK, settings);
  client.setQueryData(getNotificationPreferencesQueryKey(), preferences);
  // Reads the settings back from the cache, as the sheet does.
  const Live: React.FC = () => {
    const { data } = useQuery<UserSettingsDTO>({ queryKey: USER_SETTINGS_QK, queryFn: () => settings });
    return data ? <Part settings={data} /> : null;
  };
  render(
    <QueryClientProvider client={client}>
      <SavedProvider>
        <Mark />
        <Live />
      </SavedProvider>
    </QueryClientProvider>,
  );
};

const category = (over: Partial<NotificationPreference>) => partialMock<NotificationPreference>({
  category: "POLICIES",
  label: "Policies",
  enabled: true,
  mandatory: false,
  canManage: true,
  emailAvailable: true,
  emailEnabled: true,
  emailLocked: false,
  ...over,
});

beforeEach(() => {
  save.mockReset();
  setPreference.mockReset();
  toastError.mockReset();
});

it("opens on the part its address names", () => {
  const scroll = jest.spyOn(Element.prototype, "scrollIntoView");
  window.location.hash = "#notifications";
  show(NotificationsPart, base);
  expect(scroll.mock.contexts[0]).toHaveAttribute("id", "notifications");
  window.location.hash = "";
});

describe("My preferences: a change saves itself", () => {
  it("asks for the year only while the birthday shows", () => {
    show(BirthdayPart, { ...base, showBirthdayOnHome: false });

    expect(screen.getByRole("switch", { name: "Show my birthday to colleagues" })).not.toBeChecked();
    expect(screen.queryByRole("switch", { name: "Show the year too" })).not.toBeInTheDocument();
  });

  it("saves the switch at once and says Saved", async () => {
    save.mockResolvedValue({ status: ActionStatus.SUCCESS, data: { ...base, showBirthYear: true } });
    show(BirthdayPart, base);

    await userEvent.click(screen.getByRole("switch", { name: "Show the year too" }));

    expect(save).toHaveBeenCalledWith({ showBirthYear: true });
    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("saved"));
    expect(screen.getByRole("switch", { name: "Show the year too" })).toBeChecked();
  });

  it("puts the switch back when the save fails, and offers to try again", async () => {
    save.mockResolvedValue({ status: ActionStatus.ERROR, errorMessage: "no" });
    show(BirthdayPart, base);

    await userEvent.click(screen.getByRole("switch", { name: "Show the year too" }));

    await waitFor(() => expect(toastError).toHaveBeenCalled());
    expect(toastError.mock.calls[0][0]).toBe("Couldn’t save the birthday");
    expect(toastError.mock.calls[0][1].action.label).toBe("Retry");
    expect(screen.getByRole("switch", { name: "Show the year too" })).not.toBeChecked();
    expect(screen.getByRole("status")).toHaveTextContent("none");
  });
});

describe("My preferences: notifications", () => {
  it("gives no switch to a category that only asks the person to act", () => {
    show(NotificationsPart, base, [category({ category: "TASKS", label: "Tasks", mandatory: true })]);

    expect(screen.getByText("Always on")).toBeInTheDocument();
    expect(screen.queryByRole("switch", { name: "Tasks in the app" })).not.toBeInTheDocument();
  });

  it("says who decides when the company has fixed a category", () => {
    show(NotificationsPart, base, [category({ canManage: false })]);

    expect(screen.getByText("Managed by your organization")).toBeInTheDocument();
    expect(screen.queryByRole("switch", { name: "Policies in the app" })).not.toBeInTheDocument();
  });

  it("switches the email off with the app in one call", async () => {
    setPreference.mockResolvedValue({ status: ActionStatus.SUCCESS });
    show(NotificationsPart, base, [category({})]);

    await userEvent.click(screen.getByRole("switch", { name: "Policies in the app" }));

    await waitFor(() => expect(screen.getByRole("status")).toHaveTextContent("saved"));
    expect(setPreference.mock.calls).toEqual([["POLICIES", false, "IN_APP"]]);
    expect(screen.getByRole("switch", { name: "Policies by email" })).not.toBeChecked();
  });

  it("hides the hour while the daily email is off", () => {
    show(NotificationsPart, { ...base, dailyEmail: false });

    expect(screen.getByRole("switch", { name: "Daily email" })).not.toBeChecked();
    expect(screen.queryByRole("combobox", { name: "The hour of the daily email" })).not.toBeInTheDocument();
  });
});
