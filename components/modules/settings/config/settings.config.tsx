import type { Messages } from "@/i18n/messages";
import { canAccess, type AccessAction, type AccessScope, type EffectiveAccess, type ResourceCode } from "@/models/access";
import {
  Building03Icon,
  Calendar03Icon,
  Settings01Icon,
  ShieldUserIcon,
  UserGroupIcon,
  WorkflowSquare03Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";

/** A right that shows a settings item — for the items a VIEW does not describe. */
export type SettingsGrant = { resource: ResourceCode; action: AccessAction; scope?: AccessScope };

/** A key of the settings menu in the `navigation` catalogue (`settingsMenu.items.*`, `settingsMenu.groups.*`). */
export type SettingsMenuItemKey = `settingsMenu.items.${keyof Messages["navigation"]["settingsMenu"]["items"] & string}`;
export type SettingsMenuGroupKey = `settingsMenu.groups.${keyof Messages["navigation"]["settingsMenu"]["groups"] & string}`;

/**
 * An entry of the menu. It holds the **key** of its label, not the label: whoever renders it translates
 * with the navigation catalogue, since this module runs outside React.
 */
type SettingsMenuEntry = {
  labelKey: SettingsMenuItemKey;
  href: string;
  external?: boolean;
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
  icon?: React.ReactNode;
  items: SettingsMenuEntry[];
};

/** The settings menu — keys only; the hub, the sidebar and quick search translate them. */
export const settingsGroups: SettingsMenuGroup[] = [
  {
    id: "general",
    titleKey: "settingsMenu.groups.general",
    icon: <Icon icon={Building03Icon} />,
    items: [
      { labelKey: "settingsMenu.items.company", href: "/settings/general/company", resources: ["SETTINGS.GENERAL"] },
      { labelKey: "settingsMenu.items.appearance", href: "/settings/general/customisation", resources: ["SETTINGS.GENERAL"] },
      {
        labelKey: "settingsMenu.items.legalEntitiesOffices",
        href: "/settings/general/legal-entities",
        resources: ["ORG.LEGAL_ENTITY", "ORG.OFFICE"],
      },
      {
        labelKey: "settingsMenu.items.departments",
        href: "/settings/general/departments",
        resources: ["ORG.DEPARTMENT"],
      },
      {
        labelKey: "settingsMenu.items.teams",
        href: "/settings/general/teams",
        resources: ["ORG.TEAM"],
      },
      {
        labelKey: "settingsMenu.items.jobCatalog",
        href: "/settings/general/job-catalog",
        resources: ["JOBS.FAMILY", "JOBS.LEVEL_GROUP", "JOBS.LEVEL", "JOBS.TITLE"],
      },
      {
        labelKey: "settingsMenu.items.importExport",
        href: "/settings/general/import",
        // The rights of the three import kinds: whoever may run one finds the page.
        grants: [
          { resource: "PEOPLE.PROFILE", action: "EDIT", scope: "COMPANY" },
          { resource: "ORG.DEPARTMENT", action: "EDIT" },
          { resource: "ORG.TEAM", action: "EDIT" },
          { resource: "PEOPLE.TIME_OFF_POLICIES", action: "EDIT" },
        ],
      },
      {
        labelKey: "settingsMenu.items.templates",
        href: "/settings/general/templates",
        resources: ["ROLES.ROLE", "PEOPLE.ATTRIBUTES", "PEOPLE.LIFECYCLE_TEMPLATES"],
      },
    ],
  },
  {
    id: "people",
    titleKey: "settingsMenu.groups.people",
    icon: <Icon icon={UserGroupIcon} />,
    items: [
      { labelKey: "settingsMenu.items.employeeInformation", href: "/settings/people/attributes", resources: ["PEOPLE.ATTRIBUTES"] },
      { labelKey: "settingsMenu.items.rolesAccess", href: "/settings/people/roles", resources: ["ROLES.ROLE"] },
      { labelKey: "settingsMenu.items.documents", href: "/settings/people/documents", resources: ["PEOPLE.DOCUMENT_CATEGORIES"] },
      { labelKey: "settingsMenu.items.salary", href: "/settings/people/salary", resources: ["SETTINGS.GENERAL"] },
      { labelKey: "settingsMenu.items.dataPrivacy", href: "/settings/people/data-privacy", resources: ["SETTINGS.GENERAL"] },
    ],
  },
  {
    id: "time",
    titleKey: "settingsMenu.groups.time",
    icon: <Icon icon={Calendar03Icon} />,
    items: [
      { labelKey: "settingsMenu.items.timeOff", href: "/settings/time/leave-type", resources: ["PEOPLE.TIME_OFF_POLICIES"] },
      {
        labelKey: "settingsMenu.items.publicHolidays",
        href: "/settings/time/public-holidays",
        resources: ["ORG.PUBLIC_HOLIDAY_CALENDAR", "ORG.PUBLIC_HOLIDAY_TEMPLATE"],
      },
      { labelKey: "settingsMenu.items.attendance", href: "/settings/time/attendance", resources: ["SETTINGS.GENERAL"] },
    ],
  },
  {
    id: "automation",
    titleKey: "settingsMenu.groups.automation",
    icon: <Icon icon={WorkflowSquare03Icon} />,
    // Automations themselves left for the main navigation (`/automations`).
    items: [
      {
        labelKey: "settingsMenu.items.lifecycle",
        href: "/settings/automation/preboarding",
        resources: ["PEOPLE.LIFECYCLE_TEMPLATES", "SETTINGS.GENERAL"],
      },
      { labelKey: "settingsMenu.items.approvals", href: "/settings/automation/approvals", resources: ["SETTINGS.GENERAL"] },
      { labelKey: "settingsMenu.items.notifications", href: "/settings/automation/notifications", resources: ["SETTINGS.GENERAL"] },
      { labelKey: "settingsMenu.items.integrations", href: "/settings/automation/integrations", resources: ["SETTINGS.GENERAL"] },
    ],
  }, {
    id: "tech",
    titleKey: "settingsMenu.groups.tech",
    icon: <Icon icon={Settings01Icon} />,
    items: [
      { labelKey: "settingsMenu.items.api", href: "/settings/tech/api", resources: ["SETTINGS.GENERAL"] },
      { labelKey: "settingsMenu.items.loginSso", href: "/settings/tech/login-and-sso", resources: ["SETTINGS.GENERAL"] },
    ],
  }, {
    id: "admin",
    titleKey: "settingsMenu.groups.admin",
    icon: <Icon icon={ShieldUserIcon} />,
    items: [
      { labelKey: "settingsMenu.items.logs", href: "/settings/admin/logs", resources: ["SETTINGS.AUDIT_LOG"] },
      // Going live from the demo or the trial (no payment provider in the MVP).
      {
        labelKey: "settingsMenu.items.subscription",
        href: "/settings/admin/subscription",
        grants: [{ resource: "SETTINGS.BILLING", action: "MANAGE" }],
      },
      { labelKey: "settingsMenu.items.support", href: "/settings/admin/support", resources: ["SETTINGS.GENERAL"] },
    ],
  },
];
