import { AccessAction } from "./AccessAction";
import { AccessScope } from "./AccessScope";
import { ResourceCode } from "./ResourceCode";
import type { Messages } from "@/i18n/messages";

/**
 * The words of a resource live in the `access` catalogue: `resources.<messageKey>.label` and
 * `.description`, and a group's title is `resourceGroups.<id>` — the registry holds no English.
 */
export type ResourceMessageKey = keyof Messages["access"]["resources"];

export type ResourceDefinition = {
  code: ResourceCode;
  messageKey: ResourceMessageKey;
  supportedActions: AccessAction[];
  supportedScopes: AccessScope[];
  /** Held by the System Owner alone: no role may grant it, so the role editor does not offer it. */
  ownerOnly?: true;
};

export type ResourceGroup = {
  id: "settings" | "people" | "organization" | "jobs" | "roles" | "notifications";
  resources: ResourceDefinition[];
};

const ALL_ACTIONS: AccessAction[] = ["VIEW", "EDIT", "MANAGE"];
// Mirrors ResourceRegistry.PEOPLE_ACTIONS: only a person can be blocked, so only the person resource
// offers BLOCK — the circle who may end someone's sign-in, which is usually smaller than MANAGE's.
const PEOPLE_ACTIONS: AccessAction[] = ["VIEW", "EDIT", "MANAGE", "BLOCK"];
const MANAGE_ONLY: AccessAction[] = ["MANAGE"];
const COMPANY_ONLY: AccessScope[] = ["COMPANY"];
// Mirrors ResourceRegistry.ALL_SCOPES on the backend — resourceRegistry.test.ts fails if they drift.
// CUSTOM must arrive with its filters (RA00006), and filters without CUSTOM are rejected (RA00007).
const PERSONAL_SCOPES: AccessScope[] = [
  "SELF",
  "DIRECT_REPORTS",
  "ALL_REPORTS",
  "COMPANY",
  "MY_DEPARTMENT",
  "MY_DEPARTMENT_SUBTREE",
  "MY_TEAM",
  "MY_TEAM_SUBTREE",
  "MY_OFFICE",
  "MY_LEGAL_ENTITY",
  "CUSTOM",
];

export const RESOURCE_GROUPS: ResourceGroup[] = [
  {
    id: "settings",
    resources: [
      {
        code: "SETTINGS.GENERAL",
        messageKey: "settingsGeneral",
        supportedActions: ALL_ACTIONS,
        supportedScopes: COMPANY_ONLY,
      },
      {
        code: "SETTINGS.IMPERSONATION",
        messageKey: "settingsImpersonation",
        supportedActions: ["MANAGE"],
        supportedScopes: COMPANY_ONLY,
      },
      {
        // Who decides who can sign in as whom.
        code: "SETTINGS.IDENTITY",
        messageKey: "settingsIdentity",
        supportedActions: ["MANAGE"],
        supportedScopes: COMPANY_ONLY,
      },
      {
        code: "SETTINGS.AUDIT_LOG",
        messageKey: "settingsAuditLog",
        supportedActions: ["VIEW"],
        supportedScopes: COMPANY_ONLY,
      },
      {
        // Going live from the demo or the trial; Stripe's Billing page later.
        code: "SETTINGS.BILLING",
        messageKey: "settingsBilling",
        supportedActions: ["MANAGE"],
        supportedScopes: COMPANY_ONLY,
        ownerOnly: true,
      },
      {
        code: "SETTINGS.AUTOMATIONS",
        messageKey: "settingsAutomations",
        supportedActions: ["VIEW", "MANAGE"],
        supportedScopes: COMPANY_ONLY,
      },
      {
        // The company's switches, its webhooks and its connections.
        code: "SETTINGS.INTEGRATIONS",
        messageKey: "settingsIntegrations",
        supportedActions: ["MANAGE"],
        supportedScopes: COMPANY_ONLY,
      },
      {
        // Connecting an outside AI client to one's own account; it reads and proposes, never writes.
        code: "ASSISTANT.MCP",
        messageKey: "assistantMcp",
        supportedActions: ["VIEW"],
        supportedScopes: COMPANY_ONLY,
      },
      {
        // Asking noddo in the app; it reads as its person and every change is a card the person applies.
        code: "ASSISTANT.CHAT",
        messageKey: "assistantChat",
        supportedActions: ["VIEW"],
        supportedScopes: COMPANY_ONLY,
      },
    ],
  },
  {
    id: "people",
    resources: [
      {
        code: "PEOPLE.PROFILE",
        messageKey: "peopleProfile",
        supportedActions: PEOPLE_ACTIONS,
        supportedScopes: PERSONAL_SCOPES,
      },
      {
        code: "PEOPLE.ATTRIBUTES",
        messageKey: "peopleAttributes",
        supportedActions: ALL_ACTIONS,
        supportedScopes: COMPANY_ONLY,
      },
      {
        code: "PEOPLE.DOCUMENTS",
        messageKey: "peopleDocuments",
        supportedActions: ALL_ACTIONS,
        supportedScopes: PERSONAL_SCOPES,
      },
      {
        code: "PEOPLE.DOCUMENT_CATEGORIES",
        messageKey: "peopleDocumentCategories",
        supportedActions: ["MANAGE"],
        supportedScopes: COMPANY_ONLY,
      },
      {
        code: "PEOPLE.DOCUMENT_TEMPLATES",
        messageKey: "peopleDocumentTemplates",
        supportedActions: ["MANAGE"],
        supportedScopes: COMPANY_ONLY,
      },
      {
        code: "PEOPLE.TIME_OFF",
        messageKey: "peopleTimeOff",
        supportedActions: ALL_ACTIONS,
        supportedScopes: PERSONAL_SCOPES,
      },
      {
        code: "PEOPLE.TIME_OFF_POLICIES",
        messageKey: "peopleTimeOffPolicies",
        supportedActions: ALL_ACTIONS,
        supportedScopes: COMPANY_ONLY,
      },
      {
        code: "PEOPLE.CALENDAR",
        messageKey: "peopleCalendar",
        supportedActions: ["VIEW"],
        supportedScopes: PERSONAL_SCOPES,
      },
      {
        code: "PEOPLE.LIFECYCLE_TEMPLATES",
        messageKey: "peopleLifecycleTemplates",
        supportedActions: ALL_ACTIONS,
        supportedScopes: COMPANY_ONLY,
      },
      {
        code: "PEOPLE.LIFECYCLE_PROCESSES",
        messageKey: "peopleLifecycleProcesses",
        supportedActions: ALL_ACTIONS,
        supportedScopes: PERSONAL_SCOPES,
      },
      {
        code: "REVIEWS.FORM",
        messageKey: "reviewsForm",
        supportedActions: ALL_ACTIONS,
        supportedScopes: COMPANY_ONLY,
      },
      {
        code: "REVIEWS.CYCLE",
        messageKey: "reviewsCycle",
        supportedActions: ["VIEW", "MANAGE"],
        supportedScopes: COMPANY_ONLY,
      },
      {
        code: "REVIEWS.RESULT",
        messageKey: "reviewsResult",
        supportedActions: ["VIEW"],
        supportedScopes: PERSONAL_SCOPES,
      },
      {
        code: "FORMS.FORM",
        messageKey: "formsForm",
        supportedActions: ALL_ACTIONS,
        supportedScopes: COMPANY_ONLY,
      },
      {
        code: "FORMS.ANSWERS",
        messageKey: "formsAnswers",
        supportedActions: ["VIEW"],
        supportedScopes: COMPANY_ONLY,
      },
      {
        code: "PEOPLE.FORMS",
        messageKey: "peopleForms",
        supportedActions: ["VIEW"],
        supportedScopes: PERSONAL_SCOPES,
      },
      {
        code: "PEOPLE.ATTENDANCE",
        messageKey: "peopleAttendance",
        supportedActions: ALL_ACTIONS,
        supportedScopes: PERSONAL_SCOPES,
      },
      {
        // Mirrors ResourceRegistry: logging somebody else's time, EDIT only.
        code: "PEOPLE.ATTENDANCE_FOR_OTHERS",
        messageKey: "peopleAttendanceForOthers",
        supportedActions: ["EDIT"],
        supportedScopes: PERSONAL_SCOPES,
      },
      {
        // Mirrors ResourceRegistry: notes about a person — View reads, Edit writes.
        code: "PEOPLE.NOTES",
        messageKey: "peopleNotes",
        supportedActions: ["VIEW", "EDIT"],
        supportedScopes: PERSONAL_SCOPES,
      },
      {
        // Mirrors ResourceRegistry: a person's salary — View reads the whole record, Edit changes it. The person
        // always reads their own short view without it, and nobody but a System Owner changes their own.
        code: "PEOPLE.SALARY",
        messageKey: "peopleSalary",
        supportedActions: ["VIEW", "EDIT"],
        supportedScopes: PERSONAL_SCOPES,
      },
      {
        code: "REPORTS.REPORT",
        messageKey: "reportsReport",
        supportedActions: ALL_ACTIONS,
        supportedScopes: COMPANY_ONLY,
      },
      {
        // The company hub is read by everyone without a right: only writing and running it are granted, and posting
        // news is apart from editing the handbook people agree to.
        code: "HUB.NEWS",
        messageKey: "hubNews",
        supportedActions: ["EDIT"],
        supportedScopes: COMPANY_ONLY,
      },
      {
        code: "HUB.HANDBOOK",
        messageKey: "hubHandbook",
        supportedActions: ["EDIT"],
        supportedScopes: COMPANY_ONLY,
      },
      {
        code: "HUB.CONTENT",
        messageKey: "hubContent",
        supportedActions: MANAGE_ONLY,
        supportedScopes: COMPANY_ONLY,
      },
    ],
  },
  {
    id: "organization",
    resources: [
      {
        code: "ORG.DEPARTMENT",
        messageKey: "orgDepartment",
        supportedActions: ALL_ACTIONS,
        supportedScopes: COMPANY_ONLY,
      },
      {
        code: "ORG.TEAM",
        messageKey: "orgTeam",
        supportedActions: ALL_ACTIONS,
        supportedScopes: COMPANY_ONLY,
      },
      {
        code: "ORG.OFFICE",
        messageKey: "orgOffice",
        supportedActions: ALL_ACTIONS,
        supportedScopes: COMPANY_ONLY,
      },
      {
        code: "ORG.LEGAL_ENTITY",
        messageKey: "orgLegalEntity",
        supportedActions: ALL_ACTIONS,
        supportedScopes: COMPANY_ONLY,
      },
      {
        code: "ORG.PUBLIC_HOLIDAY_CALENDAR",
        messageKey: "orgPublicHolidayCalendar",
        supportedActions: ALL_ACTIONS,
        supportedScopes: COMPANY_ONLY,
      },
      {
        code: "ORG.PUBLIC_HOLIDAY_TEMPLATE",
        messageKey: "orgPublicHolidayTemplate",
        supportedActions: ["VIEW"],
        supportedScopes: COMPANY_ONLY,
      },
    ],
  },
  {
    id: "jobs",
    resources: [
      {
        code: "JOBS.FAMILY",
        messageKey: "jobsFamily",
        supportedActions: ALL_ACTIONS,
        supportedScopes: COMPANY_ONLY,
      },
      {
        code: "JOBS.LEVEL_GROUP",
        messageKey: "jobsLevelGroup",
        supportedActions: ALL_ACTIONS,
        supportedScopes: COMPANY_ONLY,
      },
      {
        code: "JOBS.LEVEL",
        messageKey: "jobsLevel",
        supportedActions: ALL_ACTIONS,
        supportedScopes: COMPANY_ONLY,
      },
      {
        code: "JOBS.TITLE",
        messageKey: "jobsTitle",
        supportedActions: ALL_ACTIONS,
        supportedScopes: COMPANY_ONLY,
      },
    ],
  },
  {
    id: "roles",
    resources: [
      {
        code: "ROLES.ROLE",
        messageKey: "rolesRole",
        supportedActions: ALL_ACTIONS,
        supportedScopes: COMPANY_ONLY,
      },
    ],
  },
  {
    id: "notifications",
    resources: [
      {
        code: "NOTIFICATION.APPROVALS",
        messageKey: "notificationApprovals",
        supportedActions: MANAGE_ONLY,
        supportedScopes: COMPANY_ONLY,
      },
      {
        code: "NOTIFICATION.ORG_CHANGES",
        messageKey: "notificationOrgChanges",
        supportedActions: MANAGE_ONLY,
        supportedScopes: COMPANY_ONLY,
      },
      {
        code: "NOTIFICATION.POLICIES",
        messageKey: "notificationPolicies",
        supportedActions: MANAGE_ONLY,
        supportedScopes: COMPANY_ONLY,
      },
      {
        code: "NOTIFICATION.DOCUMENTS",
        messageKey: "notificationDocuments",
        supportedActions: MANAGE_ONLY,
        supportedScopes: COMPANY_ONLY,
      },
      {
        code: "NOTIFICATION.COMPANY_NEWS",
        messageKey: "notificationCompanyNews",
        supportedActions: MANAGE_ONLY,
        supportedScopes: COMPANY_ONLY,
      },
    ],
  },
];

/** What a role can be given: every resource but the owner's own. */
export const GRANTABLE_RESOURCE_GROUPS: ResourceGroup[] = RESOURCE_GROUPS
  .map((group) => ({ ...group, resources: group.resources.filter((resource) => !resource.ownerOnly) }))
  .filter((group) => group.resources.length > 0);

export const RESOURCE_DEFINITIONS: Record<ResourceCode, ResourceDefinition> =
  Object.fromEntries(
    RESOURCE_GROUPS.flatMap((group) => group.resources).map((resource) => [
      resource.code,
      resource,
    ]),
  ) as Record<ResourceCode, ResourceDefinition>;

// True only for a resource/action/scope combination the backend actually supports.
// Use this to prevent the UI from ever assembling a permission payload the backend
// would reject (422 RA00001/RA00002/RA00003).
export function isSupportedPermission(
  resource: ResourceCode,
  action: AccessAction,
  scope: AccessScope,
): boolean {
  const definition = RESOURCE_DEFINITIONS[resource];
  if (!definition) return false;
  return definition.supportedActions.includes(action) && definition.supportedScopes.includes(scope);
}
