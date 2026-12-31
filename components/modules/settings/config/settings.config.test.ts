import type { EffectiveAccess, ResourceAccess, ResourceCode } from "@/models/access";
import { canSeeSettingsItem, settingsGroups } from "@/components/modules/settings/config/settings.config";
import { buildSearchPages } from "@/components/modules/search/utils/searchPages";

type Grants = Partial<Record<ResourceCode, ResourceAccess>>;

const reader = (permissions: Grants): EffectiveAccess => ({
  systemOwner: false, admin: false,
  permissions,
  fields: {},
  moduleSummary: {},
  accessHash: "h",
});

const importItem = settingsGroups.flatMap((group) => group.items).find((item) => item.href === "/settings/general/import")!;

/** Whoever may run one of the three import kinds finds the page, and nobody else is offered it. */
describe("the Import & export entry", () => {
  it.each<[string, Grants]>([
    ["whoever adds people", { "PEOPLE.PROFILE": { MANAGE: ["COMPANY"] } }],
    ["a department editor", { "ORG.DEPARTMENT": { EDIT: ["COMPANY"] } }],
    ["a team editor", { "ORG.TEAM": { EDIT: ["COMPANY"] } }],
    ["whoever sets everybody's balances", { "PEOPLE.TIME_OFF": { MANAGE: ["COMPANY"] } }],
  ])("is offered to %s", (_who, permissions) => {
    expect(canSeeSettingsItem(reader(permissions), importItem)).toBe(true);
  });

  it.each<[string, Grants]>([
    ["whoever only changes profiles", { "PEOPLE.PROFILE": { EDIT: ["COMPANY"] } }],
    ["whoever manages their department only", { "PEOPLE.PROFILE": { MANAGE: ["MY_DEPARTMENT"] } }],
    ["a time-off policy editor", { "PEOPLE.TIME_OFF_POLICIES": { EDIT: ["COMPANY"] } }],
    ["whoever manages their department's time off", { "PEOPLE.TIME_OFF": { MANAGE: ["MY_DEPARTMENT"] } }],
    ["a reader of every profile", { "PEOPLE.PROFILE": { VIEW: ["COMPANY"] } }],
    ["a general-settings admin with no import right", { "SETTINGS.GENERAL": { VIEW: ["COMPANY"], EDIT: ["COMPANY"] } }],
  ])("is not offered to %s", (_who, permissions) => {
    expect(canSeeSettingsItem(reader(permissions), importItem)).toBe(false);
  });

  it("is found by quick search exactly when the hub offers it", () => {
    const labels = { label: (key: string) => key, section: (groupTitle: string) => groupTitle, words: () => "" };
    const pages = buildSearchPages([], reader({ "PEOPLE.TIME_OFF": { MANAGE: ["COMPANY"] } }), labels);
    expect(pages.map((page) => page.href)).toContain("/settings/general/import");
  });
});

const holidaysItem = settingsGroups.flatMap((group) => group.items).find((item) => item.href === "/settings/time/public-holidays")!;

/** The page is for changing calendars; picking one elsewhere needs only VIEW and is not this page. */
describe("the Public holidays entry", () => {
  it("is offered to a calendar editor", () => {
    expect(canSeeSettingsItem(reader({ "ORG.PUBLIC_HOLIDAY_CALENDAR": { VIEW: ["COMPANY"], EDIT: ["COMPANY"] } }), holidaysItem)).toBe(true);
  });

  it.each<[string, Grants]>([
    ["a calendar reader", { "ORG.PUBLIC_HOLIDAY_CALENDAR": { VIEW: ["COMPANY"] } }],
  ])("is not offered to %s", (_who, permissions) => {
    expect(canSeeSettingsItem(reader(permissions), holidaysItem)).toBe(false);
  });
});
