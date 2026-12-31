import { fireEvent, render, screen, within } from "@testing-library/react";

import type { EffectiveAccess } from "@/models/access";
import SettingsContainer from "./SettingsContainer";

const useAccess = jest.fn();
jest.mock("@/components/auth/useAccess", () => ({ useAccess: () => useAccess() }));
jest.mock("@/components/modules/userSettings/hooks", () => ({ useUserSettings: () => ({ data: { attendanceOn: true } }) }));
const useAttributeGroups = jest.fn();
jest.mock("@/components/modules/settings/modules/attributes/hooks/AttributeGroup/useAttributeGroups", () => ({
  useAttributeGroups: (options: unknown) => useAttributeGroups(options),
}));

const reader = (permissions: EffectiveAccess["permissions"]): EffectiveAccess => ({
  systemOwner: false,
  admin: false,
  permissions,
  fields: {},
  moduleSummary: {},
  accessHash: "h",
});
const as = (permissions: EffectiveAccess["permissions"]) =>
  useAccess.mockReturnValue({ access: reader(permissions), loading: false, unavailable: false, refresh: jest.fn() });

const VIEW = { VIEW: ["COMPANY" as const] };
const type = (value: string) => fireEvent.change(screen.getByRole("textbox", { name: "Find a setting" }), { target: { value } });

beforeEach(() => useAttributeGroups.mockReturnValue({ data: undefined }));

describe("the Settings home", () => {
  it("shows only the groups and pages the reader may open", () => {
    as({ "ORG.TEAM": VIEW });
    render(<SettingsContainer />);
    const group = screen.getByRole("region", { name: "Organization" });
    expect(within(group).getAllByRole("link").map((link) => link.textContent)).toEqual(["Teams"]);
    expect(screen.queryByRole("region", { name: "Company" })).not.toBeInTheDocument();
  });

  it("names what is not built yet without linking to it", () => {
    as({ "SETTINGS.GENERAL": VIEW, "ORG.TEAM": { EDIT: ["COMPANY"] } });
    render(<SettingsContainer />);
    expect(screen.getByText("API")).toHaveTextContent("Soon");
    expect(screen.queryByRole("link", { name: /API/ })).not.toBeInTheDocument();
    type("api");
    expect(screen.getByText("Nothing called “api”")).toBeInTheDocument();
  });

  it("finds what is set on a page, a profile field included, and says where it is", () => {
    as({ "SETTINGS.GENERAL": VIEW, "PEOPLE.ATTRIBUTES": VIEW });
    useAttributeGroups.mockReturnValue({ data: [{ attributes: [{ name: "Work authorization" }] }] });
    render(<SettingsContainer />);
    type("work");
    const found = within(screen.getByRole("list", { name: "Settings that match" })).getAllByRole("link");
    expect(found.map((link) => [link.textContent, link.getAttribute("href")])).toEqual([
      ["Working daysCompany › Company", "/settings/general/company"],
      ["Work authorizationOrganization › Profile fields", "/settings/people/attributes"],
      ["Working hoursAttendance", "/settings/time/attendance"],
    ]);
  });

  it("asks for the profile fields only once somebody types, and never without the right to them", () => {
    as({ "PEOPLE.ATTRIBUTES": VIEW });
    render(<SettingsContainer />);
    expect(useAttributeGroups).toHaveBeenLastCalledWith({ enabled: false });
    type("w");
    expect(useAttributeGroups).toHaveBeenLastCalledWith({ enabled: true });

    as({ "SETTINGS.GENERAL": VIEW });
    type("wo");
    expect(useAttributeGroups).toHaveBeenLastCalledWith({ enabled: false });
  });

  it("is a page that is not there for a reader with nothing in it, once their rights are read", () => {
    as({});
    const { unmount } = render(<SettingsContainer />);
    expect(screen.getByRole("heading", { name: "We can’t find this page" })).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
    unmount();

    useAccess.mockReturnValue({ access: null, loading: true, unavailable: false, refresh: jest.fn() });
    render(<SettingsContainer />);
    expect(screen.queryByRole("heading", { name: "We can’t find this page" })).not.toBeInTheDocument();
  });

  it("unfolds what is new", () => {
    as({ "SETTINGS.GENERAL": VIEW });
    render(<SettingsContainer />);
    expect(screen.queryByText("Reports are here")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "3 more" }));
    expect(screen.getByText("Reports are here")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Hide" })).toHaveAttribute("aria-expanded", "true");
  });
});
