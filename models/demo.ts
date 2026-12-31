/**
 * The demo company (= the trial), its 14 days and going live. The shapes Java's `CompanyState` and
 * `GoLiveDTOs` answer with.
 */

export type SubscriptionStatus = "TRIALING" | "ACTIVE" | "READ_ONLY" | "COMPED";

export type GoLiveStatusCode = "REQUESTED" | "ACTIVATED" | "RUNNING" | "DONE" | "FAILED";

/** The company's state for the app shell (`GET /company/state`). The same answer for everybody in the company. */
export type CompanyState = {
  status: SubscriptionStatus;
  writable: boolean;
  /** Still holds sample data — a demo. */
  isDemo: boolean;
  trialEndsAt: string | null;
  trialDaysLeft: number | null;
  readOnlySince: string | null;
  goLive: GoLiveStatusCode | null;
};

export type GoLiveKind =
  | "OFFICE"
  | "LEGAL_ENTITY"
  | "ORG_UNIT"
  | "JOB_FAMILY"
  | "JOB_LEVEL"
  | "JOB"
  | "CALENDAR"
  | "ROLE"
  | "POLICY"
  | "PROCESS_TEMPLATE"
  | "AUTOMATION";

export const GO_LIVE_KINDS: GoLiveKind[] = [
  "OFFICE",
  "LEGAL_ENTITY",
  "ORG_UNIT",
  "JOB_FAMILY",
  "JOB_LEVEL",
  "JOB",
  "CALENDAR",
  "ROLE",
  "POLICY",
  "PROCESS_TEMPLATE",
  "AUTOMATION",
];

/** One piece of the example's set-up on the Keep/Delete list. */
export type GoLiveItem = {
  kind: GoLiveKind;
  id: string;
  name: string;
  /** DEPARTMENT or TEAM for an org unit. */
  detail: string | null;
  /** The suggested choice. */
  keep: boolean;
  reason: "EDITED" | "IN_USE" | "SAMPLE";
  /** The automations, saved views and reports that name it inside their definitions. */
  usedBy?: GoLiveUse[];
};

export type GoLiveUse = { kind: "AUTOMATION" | "VIEW" | "REPORT"; id: string; name: string };

export type GoLiveCountKey =
  | "samplePeople"
  | "timeOffRequests"
  | "processes"
  | "documents"
  | "attendanceEntries"
  | "automationRuns"
  | "reviewCycles"
  | "tasks"
  | "posts"
  | "notes"
  | "formAnswers"
  | "assistantChats"
  | "plannedChanges"
  | "journalLines";

export type GoLivePreview = {
  isDemo: boolean;
  items: GoLiveItem[];
  counts: Partial<Record<GoLiveCountKey, number>>;
};

export type GoLiveStatus = {
  status: GoLiveStatusCode;
  step: string | null;
  requestedAt: string | null;
  requestedByName: string | null;
  activatedAt: string | null;
  activatedBy: string | null;
  finishedAt: string | null;
  counts: Partial<Record<string, number>> | null;
  errorDetail: string | null;
};

/** The key the backend reads a kept row by: `KIND:id`. */
export const keepKey = (item: Pick<GoLiveItem, "kind" | "id">): string => `${item.kind}:${item.id}`;

/** The trial's person at noddo, as the page shows them. */
export type TrialPerson = { name: string; avatarUrl: string | null };

/** A call booked through NeetoCal; its time is a moment, its zone the invitee's. */
export type TrialCall = {
  startsAt: string;
  endsAt: string | null;
  timeZone: string | null;
  meetingUrl: string | null;
  rescheduleUrl: string | null;
};

/** What is waiting on noddo: the note, if one was sent, and the call, while one is booked. */
export type TrialAsk = {
  id: string;
  note: string | null;
  noteSentAt: string | null;
  requestedByEmail: string | null;
  call: TrialCall | null;
};

/** The last grant this admin has not dismissed. */
export type TrialGrant = { id: string; days: number; credits: number; grantedAt: string };

/** Where the window's embed books the call; null when no call can be booked. */
export type TrialBooking = { organization: string; slug: string };

/**
 * Settings › Subscription for an admin who may manage billing (`GET /billing/trial`). A
 * live company keeps its person and the way to reach them; what is of the trial is empty.
 */
export type TrialView = {
  status: SubscriptionStatus;
  startedAt: string;
  endsAt: string | null;
  heldUntil: string | null;
  daysTotal: number;
  daysLeft: number;
  creditsTotal: number;
  creditsUsed: number;
  person: TrialPerson;
  ask: TrialAsk | null;
  grant: TrialGrant | null;
  booking: TrialBooking | null;
};

export const isLive = (status: SubscriptionStatus): boolean => status === "ACTIVE" || status === "COMPED";

/** The banner and the ask come only in the trial's last days. */
export const TRIAL_ASK_DAYS = 5;
