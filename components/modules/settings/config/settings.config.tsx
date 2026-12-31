import type { Messages } from "@/i18n/messages";
import { canAccess, type AccessAction, type AccessScope, type EffectiveAccess, type ResourceCode } from "@/models/access";
import {
  ArrowDataTransferHorizontalIcon,
  Building03Icon,
  Calendar03Icon,
  Clock01Icon,
  File02Icon,
  HierarchySquare02Icon,
  Money03Icon,
  News01Icon,
  SecurityCheckIcon,
  WorkflowSquare03Icon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@/components/desact/icon";

/** A right that shows a settings item — for the items a VIEW does not describe. */
export type SettingsGrant = { resource: ResourceCode; action: AccessAction; scope?: AccessScope };

/** A key of the settings menu in the `navigation` catalogue (`settingsMenu.items.*`, `settingsMenu.groups.*`). */
export type SettingsMenuItemKey = `settingsMenu.items.${keyof Messages["navigation"]["settingsMenu"]["items"] & string}`;
export type SettingsMenuGroupKey = `settingsMenu.groups.${keyof Messages["navigation"]["settingsMenu"]["groups"] & string}`;
export type SettingsMenuFindKey = `settingsMenu.finds.${keyof Messages["navigation"]["settingsMenu"]["finds"] & string}`;

/**
 * An entry of the menu. It holds the **key** of its label, not the label: whoever renders it translates
 * with the navigation catalogue, since this module runs outside React.
 */
export type SettingsMenuEntry = {
  labelKey: SettingsMenuItemKey;
  /** Absent while the page is not built: the entry shows with "Soon" and leads nowhere. */
  href?: string;
  /** What is set on the page itself, so its search finds "Working days" as well as "Company". */
  finds?: SettingsMenuFindKey[];
  /** The item shows to a reader who may VIEW any of these. */
  resources?: ResourceCode[];
  /** Instead of `resources`: the item shows to a reader holding any of these rights. */
  grants?: SettingsGrant[];
};

/**
 * Whether the menu offers an item to this reader — UX only; every page asks the backend again. The one
 * check the settings hub, the sidebar's Settings entry and quick search share, so the three cannot disagree.
 */
export const canSeeSettingsItem = (access: EffectiveAccess | null | undefined, item: SettingsMenuEntry): boolean => {
  if (item.grants?.length) return item.grants.some((grant) => canAccess({ access, ...grant }));
  if (!item.resources?.length) return true;
  return item.resources.some((resource) => canAccess({ access, resource, action: "VIEW" }));
};

type SettingsMenuGroup = {
  id: string;
  titleKey: SettingsMenuGroupKey;
  icon: IconSvgElement;
  /** A part of the product with settings of its own: drawn smaller, under the shared groups. */
  feature?: boolean;
  items: SettingsMenuEntry[];
};

/** The settings menu — keys only; the home, the sidebar and quick search translate them. */
export const settingsGroups: SettingsMenuGroup[] = [
  {
    id: "company",
    titleKey: "settingsMenu.groups.company",
    icon: Building03Icon,
    items: [
      { labelKey: "settingsMenu.items.company", href: "/settings/general/company", finds: ["settingsMenu.finds.companyName", "settingsMenu.finds.website", "settingsMenu.finds.loginAddress", "settingsMenu.finds.language", "settingsMenu.finds.timezone", "settingsMenu.finds.weekStart", "settingsMenu.finds.workingDays", "settingsMenu.finds.holidayCalendar"], resources: ["SETTINGS.GENERAL"] },
      { labelKey: "settingsMenu.items.appearance", href: "/settings/general/customisation", finds: ["settingsMenu.finds.logo", "settingsMenu.finds.accentColour"], resources: ["SETTINGS.GENERAL"] },
      { labelKey: "settingsMenu.items.legalEntitiesOffices", href: "/settings/general/offices", finds: ["settingsMenu.finds.offices", "settingsMenu.finds.legalEntities"], resources: ["ORG.LEGAL_ENTITY", "ORG.OFFICE"] },
      // Going live from the demo or the trial.
      { labelKey: "settingsMenu.items.subscription", href: "/settings/admin/subscription", grants: [{ resource: "SETTINGS.BILLING", action: "MANAGE" }] },
    ],
  },
  {
    id: "organization",
    titleKey: "settingsMenu.groups.organization",
    icon: HierarchySquare02Icon,
    items: [
      { labelKey: "settingsMenu.items.departments", href: "/settings/general/departments", resources: ["ORG.DEPARTMENT"] },
      { labelKey: "settingsMenu.items.teams", href: "/settings/general/teams", resources: ["ORG.TEAM"] },
      { labelKey: "settingsMenu.items.jobCatalog", href: "/settings/general/job-catalog", finds: ["settingsMenu.finds.levels"], resources: ["JOBS.FAMILY"] },
      { labelKey: "settingsMenu.items.employeeInformation", href: "/settings/people/attributes", resources: ["PEOPLE.ATTRIBUTES"] },
    ],
  },
  {
    id: "security",
    titleKey: "settingsMenu.groups.security",
    icon: SecurityCheckIcon,
    items: [
      { labelKey: "settingsMenu.items.rolesAccess", href: "/settings/people/roles", resources: ["ROLES.ROLE"] },
      { labelKey: "settingsMenu.items.loginSso", href: "/settings/tech/login-and-sso", finds: ["settingsMenu.finds.singleSignOn", "settingsMenu.finds.twoStep"], grants: [{ resource: "SETTINGS.IDENTITY", action: "MANAGE" }] },
      { labelKey: "settingsMenu.items.dataPrivacy", href: "/settings/people/data-privacy", resources: ["SETTINGS.GENERAL"] },
      { labelKey: "settingsMenu.items.logs", href: "/settings/admin/logs", resources: ["SETTINGS.AUDIT_LOG"] },
    ],
  },
  {
    id: "data",
    titleKey: "settingsMenu.groups.data",
    icon: ArrowDataTransferHorizontalIcon,
    items: [
      {
        labelKey: "settingsMenu.items.importExport",
        href: "/settings/general/import",
        // The rights of the three import kinds: whoever may run one finds the page.
        grants: [
          { resource: "PEOPLE.PROFILE", action: "MANAGE", scope: "COMPANY" },
          { resource: "ORG.DEPARTMENT", action: "EDIT" },
          { resource: "ORG.TEAM", action: "EDIT" },
          { resource: "PEOPLE.TIME_OFF", action: "MANAGE", scope: "COMPANY" },
        ],
      },
      { labelKey: "settingsMenu.items.integrations", grants: [{ resource: "SETTINGS.INTEGRATIONS", action: "MANAGE" }] },
      { labelKey: "settingsMenu.items.api", resources: ["SETTINGS.GENERAL"] },
    ],
  },
  {
    id: "calendar",
    titleKey: "settingsMenu.groups.calendar",
    icon: Calendar03Icon,
    feature: true,
    items: [
      { labelKey: "settingsMenu.items.timeOff", href: "/settings/time/leave-type", resources: ["PEOPLE.TIME_OFF_POLICIES"] },
      // A place to change calendars: reading one is open to anybody who picks it elsewhere.
      { labelKey: "settingsMenu.items.publicHolidays", href: "/settings/time/public-holidays", grants: [{ resource: "ORG.PUBLIC_HOLIDAY_CALENDAR", action: "EDIT" }] },
    ],
  },
  {
    id: "attendance",
    titleKey: "settingsMenu.groups.attendance",
    icon: Clock01Icon,
    feature: true,
    items: [
      { labelKey: "settingsMenu.items.attendance", href: "/settings/time/attendance", resources: ["SETTINGS.GENERAL"] },
      { labelKey: "settingsMenu.items.overtime", resources: ["SETTINGS.GENERAL"] },
    ],
  },
  {
    id: "salary",
    titleKey: "settingsMenu.groups.salary",
    icon: Money03Icon,
    feature: true,
    items: [
      { labelKey: "settingsMenu.items.salary", href: "/settings/people/salary", resources: ["SETTINGS.GENERAL"] },
    ],
  },
  {
    id: "documents",
    titleKey: "settingsMenu.groups.documents",
    icon: File02Icon,
    feature: true,
    items: [
      { labelKey: "settingsMenu.items.documentTemplates", href: "/settings/people/document-templates", grants: [{ resource: "PEOPLE.DOCUMENT_TEMPLATES", action: "MANAGE" }] },
      { labelKey: "settingsMenu.items.documents", href: "/settings/people/documents", grants: [{ resource: "PEOPLE.DOCUMENT_CATEGORIES", action: "MANAGE" }] },
      { labelKey: "settingsMenu.items.documentFolders", grants: [{ resource: "PEOPLE.DOCUMENT_CATEGORIES", action: "MANAGE" }] },
    ],
  },
  {
    id: "hub",
    titleKey: "settingsMenu.groups.hub",
    icon: News01Icon,
    feature: true,
    items: [
      { labelKey: "settingsMenu.items.hubPosting", href: "/hub/manage/settings", grants: [{ resource: "HUB.NEWS", action: "MANAGE" }, { resource: "HUB.HANDBOOK", action: "MANAGE" }] },
      { labelKey: "settingsMenu.items.hubMustRead", href: "/hub/manage/pages?mustRead=1", grants: [{ resource: "HUB.HANDBOOK", action: "EDIT" }] },
    ],
  },
  {
    id: "lifecycle",
    titleKey: "settingsMenu.groups.lifecycle",
    icon: WorkflowSquare03Icon,
    feature: true,
    items: [
      { labelKey: "settingsMenu.items.processTemplates", href: "/processes?tab=templates", resources: ["PEOPLE.LIFECYCLE_TEMPLATES"] },
    ],
  },
];
