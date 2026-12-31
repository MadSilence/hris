/** Onboarding and offboarding — templates, processes and tasks. */
import type { FillForm, PersonAnswers } from "@/models/forms";
import type { AttributeKey } from "@/models/attribute/systemKeys";

export type ProcessType = "ONBOARDING" | "OFFBOARDING";
/**
 * TODO: a tick, and a file when it names a category. ACKNOWLEDGE: HR's material and "I have read it", only by
 * its assignee. QUESTIONNAIRE: one of the company's forms, sent to the assignee when the task opens.
 */
export type TaskKind =
  | "TODO"
  | "FILL_FIELDS"
  | "DOCUMENT"
  | "ACKNOWLEDGE"
  | "QUESTIONNAIRE"
  | "REVIEW"
  | "NOMINATE_PEERS"
  | "APPROVE_PEERS"
  | "APPROVE_REVIEW"
  /** An automation asks for approval before its run goes on; decided with Approve / Decline on the task. */
  | "APPROVE_AUTOMATION"
  /** Sign a document made from a template: closed when everybody signed. */
  | "SIGN";

/** A review and its steps — nominating and approving peers, approving a manager review — come only from a review cycle. */
export type ReviewTaskKind = "REVIEW" | "NOMINATE_PEERS" | "APPROVE_PEERS" | "APPROVE_REVIEW";
export const REVIEW_TASK_KINDS: ReviewTaskKind[] = ["REVIEW", "NOMINATE_PEERS", "APPROVE_PEERS", "APPROVE_REVIEW"];
export const isReviewTaskKind = (k: TaskKind): k is ReviewTaskKind => (REVIEW_TASK_KINDS as TaskKind[]).includes(k);

/** The kinds a template or a running process may be given. */
export type EditableTaskKind = Exclude<TaskKind, ReviewTaskKind | "APPROVE_AUTOMATION">;
export type DueKind = "OFFSET" | "BEFORE_START";
/** MENTOR: the process's mentor, whoever that is at the time; with none, as picked at the start. */
export type TemplateAssigneeKind = "TARGET" | "ONBOARDING_MANAGER" | "MENTOR" | "SPECIFIC_USER";
/** LINE_MANAGER: a task an automation gave to "the manager" — it follows the reporting line; never in a template. */
export type AssigneeKind = TemplateAssigneeKind | "LINE_MANAGER";
/** WAITING: waits for other tasks of its process; its assignee is not told and does not see it yet. */
export type TaskStatus = "WAITING" | "OPEN" | "DONE" | "CANCELLED";
export type ProcessStatus = "PLANNED" | "IN_PROGRESS" | "COMPLETED" | "PARTIALLY_FAILED" | "CANCELLED";
/** Why a named person cannot take a task. */
export type AssigneeProblem = "MISSING" | "LEFT" | "BLOCKED" | "NOT_STARTED_DRAFT";

/** A person or a thing a task names. A person (subject, assignee, completedBy, requestedBy) also carries their first name and photo. */
export type Ref = {
  id: string;
  name: string | null;
  firstName?: string | null;
  avatarUrl?: string | null;
  /** The person has left: their open tasks wait for somebody to be picked. */
  left?: boolean | null;
  /** Their last working day; absent for somebody archived by hand. */
  leftOn?: string | null;
  /** They still work here and cannot sign in, so their open tasks wait. */
  blocked?: boolean | null;
};

/**
 * Where a task comes from — the "From" of the Tasks tab, the Tasks page and their Completed lists. Worked out by the server on read.
 */
export type TaskSource =
  | "ONBOARDING"
  | "OFFBOARDING"
  | "SIGNING"
  | "NOTE"
  | "DOCUMENT_REQUEST"
  | "MANUAL"
  | "APPROVAL"
  | "REVIEW"
  | "AUTOMATION"
  | "FORM"
  | "RETENTION"
  | "SET_INACTIVE"
  | "OVERTIME_CREDIT"
  | "HOME_ADDRESS"
  /** Somebody asked the person to fill in what is empty on their profile. */
  | "DETAILS";

/**
 * A file (uploaded to `/lifecycle/files`), a link, or a handbook page HR attaches to a task for whoever does it. A page
 * is read through the surface's own route — the app's session, or the joiner's link.
 */
export type Material = {
  type: "FILE" | "LINK" | "PAGE";
  fileId?: string | null;
  url?: string | null;
  name: string | null;
  pageId?: string | null;
};

export type TaskConfig = {
  attributeIds?: string[] | null;
  /** DOCUMENT: the file's category. TODO: when set, the to-do requires a file of this category. */
  categoryId?: string | null;
  materials?: Material[] | null;
  /** QUESTIONNAIRE: the company's form the task sends when it opens. */
  formId?: string | null;
  /** SIGN: the template sent, and the signing it was sent in — the signing screen opens it. */
  templateId?: string | null;
  envelopeId?: string | null;
  /** DOCUMENT, a request: the file uploaded into it. */
  documentId?: string | null;
};

/** Why a task cannot be done as things stand — a warning, not a refusal. `FORM_NOT_READY` is the form's, whoever does it. */
export type AccessProblem = "CANNOT_EDIT_FIELDS" | "CANNOT_UPLOAD" | "FORM_NOT_READY";

export type TemplateSummary = {
  id: string;
  type: ProcessType;
  name: string;
  description: string | null;
  taskCount: number;
  archivedAt: string | null;
  updatedAt: string;
  hasProblems: boolean;
  /** Each task's day relative to the start day, for the small timeline; null = "by the start day". */
  dayOffsets: (number | null)[];
  /** Unfinished tasks, left out of every process started from it. */
  draftCount?: number;
  /** Made from the noddo catalogue and not edited since. */
  readyMade?: boolean;
  ongoingCount?: number;
  finishedCount?: number;
  /** Never used by any process: Delete is offered, otherwise only Archive. */
  deletable?: boolean;
  /** Who does its tasks, each once: roles first, then named people. */
  assignees?: TemplateAssignee[];
};

export type TemplateAssignee = { kind: AssigneeKind; userId: string | null; name: string | null };

/** A template of the noddo catalogue, offered in Add template. */
export type CatalogueTemplate = {
  key: string;
  type: ProcessType;
  name: string;
  description: string | null;
  taskCount: number;
  dayOffsets: (number | null)[];
  assignees: AssigneeKind[];
};

export type TemplateItem = {
  id: string;
  position: number;
  kind: TaskKind;
  /** Null on a draft task saved before it had one. */
  title: string | null;
  description: string | null;
  dueKind: DueKind;
  offsetDays: number | null;
  assigneeKind: AssigneeKind;
  assigneeUserId: string | null;
  assigneeName: string | null;
  assigneeProblem: AssigneeProblem | null;
  config: TaskConfig;
  /** The ids of the items of the same template this one waits for — the arrows on the canvas. */
  waitsFor: string[];
  /** A named person who cannot do this task for anybody. */
  accessProblem?: AccessProblem | null;
  /** Unfinished: kept in the template, left out of every process started from it. */
  draft?: boolean;
  /** On a draft, the first thing it lacks. */
  draftReason?: DraftReason | null;
  /** Fields the task has to ask for: they cannot be taken off it. */
  lockedAttributeIds?: string[];
};

/** What an unfinished template task lacks — the first thing missing. */
export type DraftReason =
  | "NO_TITLE"
  | "NO_DEADLINE"
  | "NO_ASSIGNEE"
  | "NO_PERSON"
  | "NO_FIELDS"
  | "NO_FORM"
  | "FORM_NOT_READY"
  | "NO_DOCUMENT_TEMPLATE"
  | "DOCUMENT_NOT_SIGNABLE"
  | "NO_MATERIAL";

export type Template = {
  id: string;
  type: ProcessType;
  name: string;
  description: string | null;
  archivedAt: string | null;
  version: number;
  items: TemplateItem[];
  /** Made from the noddo catalogue and not edited since. */
  readyMade?: boolean;
  ongoingCount?: number;
  finishedCount?: number;
  /** Never used by any process: Delete is offered, otherwise only Archive. */
  deletable?: boolean;
  /** Null for an offboarding: a leaver has no page. */
  linkPage?: TemplateLinkPage | null;
};

/** A place on the joiner's page that a person fills: a role read when the page is, or somebody picked by name. */
export type LinkPageRole = "LINE_MANAGER" | "MENTOR" | "TEAM_LEAD" | "ONBOARDING_MANAGER" | "TEAMMATES" | "PERSON" | "COMPANY";
/** `userId` only for PERSON. */
export type LinkPageWho = { role: LinkPageRole; userId?: string | null };

/** What a company adds to the joiner's page beside their tasks. A part switched off keeps what was written. */
export type LinkPage = {
  /** `text` with `{firstName}` and friends. */
  welcome: { on: boolean; text?: string | null; signedBy: LinkPageWho };
  /** `time` is 24-hour `HH:mm`. */
  firstDay: { on: boolean; rows: { time: string; what: string; where?: string | null }[] };
  meet: { on: boolean; people: LinkPageWho[] };
};

export type LinkPagePerson = { id: string; name: string; avatarUrl: string | null };
/** `people`: those the page names, for their names and photos. */
export type TemplateLinkPage = { page: LinkPage; people: LinkPagePerson[] };

/** Somebody one process's page shows now; `entry` is the line of `page.meet.people` they come from. */
export type LinkPageShownPerson = LinkPagePerson & { entry: number; role: LinkPageRole; jobTitle: string | null };
export type ProcessLinkPage = {
  page: LinkPage;
  /** The message as the joiner reads it; a field with no value is still `{office}`. */
  text: string | null;
  emptyFields: string[];
  /** Null: the company signs. */
  signedBy: LinkPageShownPerson | null;
  people: LinkPageShownPerson[];
};

export type TemplateItemWrite = {
  kind: TaskKind;
  title: string;
  description: string | null;
  dueKind: DueKind;
  offsetDays: number | null;
  assigneeKind: AssigneeKind;
  assigneeUserId: string | null;
  config: TaskConfig | null;
  /**
   * This item's name within the request — its id when it exists, anything unique when new. Items get new ids
   * on every save, so an arrow names keys, not ids.
   */
  key?: string;
  /** The keys of the items this one waits for. */
  waitsFor?: string[];
  /** Lets an unfinished task be saved as a draft instead of refused; a finished one saves as an ordinary task. */
  draft?: boolean;
};

export type TemplateWrite = {
  type: ProcessType;
  name: string;
  description: string | null;
  items: TemplateItemWrite[];
  /** On update, the version the editor was opened with; a stale one is refused with E00409. */
  version?: number;
  /** Left out: the page stays as it is. */
  linkPage?: LinkPage;
};

/** A field a task's words use that the person has no value for; `canFill`: the reader may set it here. */
export type EmptyTaskField = { name: string; canFill: boolean };

export type Task = {
  id: string;
  kind: TaskKind;
  title: string;
  description: string | null;
  status: TaskStatus;
  dueKind: DueKind;
  dueDate: string | null;
  dueReached: boolean;
  subject: Ref;
  assigneeKind: AssigneeKind;
  assignee: Ref | null;
  processId: string | null;
  processType: ProcessType | null;
  fields: {
    id: string;
    name: string | null;
    type: string | null;
    filled: boolean;
    isRequired: boolean;
    options: { id: string; label: string }[];
    systemKey?: AttributeKey | null;
    /** The home address as it stands, for the person it is about; null for anybody else. */
    value?: Record<string, string> | null;
    /** On the home address: the person's public holidays follow its country. */
    countryGivesHolidays?: boolean;
    /** The reader's own change of it waits for approval. */
    asks?: boolean;
    /** How its value is written; a done task keeps what it was filled in with. */
    unit?: string | null;
    decScale?: number | null;
    dateHideYear?: boolean | null;
  }[] | null;
  category: Ref | null;
  completedAt: string | null;
  /** WAITING: the tasks it still waits for — "Waiting for …". Empty otherwise. */
  waitingFor: Ref[];
  materials: Material[];
  /** QUESTIONNAIRE: the person's place in the form's sending, which it is answered through; null until it has one. */
  formRecipientId?: string | null;
  /** QUESTIONNAIRE: how many questions the form it was sent has. */
  formQuestionCount?: number | null;
  /** How many of them the reader has answered without submitting; null when the form is not theirs to answer. */
  formAnsweredCount?: number | null;
  commentCount: number;
  /** SIGN: the signing it was sent in — the signing screen opens it. */
  envelopeId?: string | null;
  /** Open, and its form or its document could not be sent: the refusal's code and the values of its sentence. */
  sendProblem?: { code: string; params: string[] } | null;
  /** A document request (no process): who asked — the box says "Asked by …". */
  requestedBy?: Ref | null;
  /** A doctor's note: the time off it is for. */
  timeOff?: { requestId: string; policyName: string; policyColor: string | null; startDate: string; endDate: string } | null;
  /** Where it comes from. Sent on every task; optional only for the older fixtures. */
  source?: TaskSource;
  /** The reader may do it now — its assignee, or MANAGE over its person. */
  canComplete?: boolean;
  /** The reader may move its due date. */
  canMoveDue?: boolean;
  /** The reader may delete it: open, of no process, added by hand or from a note. */
  canDelete?: boolean;
  /** The fields of its description with no value; each is still `{office}` in the text. */
  emptyFields?: EmptyTaskField[] | null;
  /** The day its offset gave, when that was a day off for its assignee and it moved to the working day before. */
  dueMovedFrom?: string | null;
  /** DONE: who did it. */
  completedBy?: Ref | null;
  /** When it was given. Optional only for the older fixtures. */
  createdAt?: string | null;
};

/**
 * `GET /tasks/{id}/result`: what a typed task produced, read when its window opens. Each part is null when there is
 * none or it is not the reader's to see.
 */
export type TaskResult = {
  /** The file a closed upload task was done with. */
  file: { id: string; name: string; sizeBytes: number; uploadedAt: string | null } | null;
  /** A fill-fields task: each field's value as the person's profile gives it to the reader. */
  fields: { id: string; value: unknown }[] | null;
  /** A questionnaire answered. */
  answers: PersonAnswers | null;
};

/** A person in a filter menu — Assignee or Person — with how many of the listed tasks are theirs. */
export type TaskPersonFacet = { id: string; name: string; firstName: string | null; avatarUrl: string | null; count: number };

/** One process of a person in one line: running ones, and a completed one for 7 days after it finished. */
export type PersonProcessSummary = {
  id: string;
  type: ProcessType;
  status: ProcessStatus;
  done: number;
  total: number;
  overdue: number;
  startDate: string | null;
  lastDay: string | null;
  finishedOn: string | null;
};

const OPEN_PROCESS: ReadonlySet<ProcessStatus> = new Set(["PLANNED", "IN_PROGRESS", "PARTIALLY_FAILED"]);

/** Planned or going on; one with a failed start still is, until somebody finishes or cancels it. */
export const isOpenProcess = (process: { status: ProcessStatus }) => OPEN_PROCESS.has(process.status);

/** `GET /users/{userId}/tasks`: the open and waiting tasks about one person the reader may see. */
export type PersonTasks = {
  today: string;
  viewer: { seesProcesses: boolean; canAdd: boolean; assigneeLocked: boolean };
  total: number;
  tasks: Task[];
  assignees: TaskPersonFacet[];
  processes: PersonProcessSummary[];
  completedCount: number;
};

export type TasksView = "MINE" | "ALL";

/** `GET /tasks`: the sidebar page. `counts.all` is null for a reader with no All tasks tab. */
export type TasksPage = {
  today: string;
  view: TasksView;
  counts: { mine: number; all: number | null };
  canSeeAll: boolean;
  tasks: Task[];
  people: TaskPersonFacet[];
  assignees: TaskPersonFacet[];
};

/** A page of done tasks, the latest first. */
export type CompletedTasksPage = { items: Task[]; total: number; page: number; size: number };

/** `POST /tasks/create`. `assigneeUserId` null: the writer. */
export type CreateTaskRequest = {
  title: string;
  subjectUserId: string;
  assigneeUserId: string | null;
  dueDate: string;
  description?: string | null;
};

/** A task added to a running process; its date is a calendar day. */
export type TaskAddRequest = {
  kind: TaskKind;
  title: string;
  description: string | null;
  dueDate: string | null;
  assigneeKind: TemplateAssigneeKind;
  assigneeUserId: string | null;
  config: TaskConfig | null;
};

/** A task of no process given to somebody else, with the day it moves to when it moves. */
export type ReassignTaskRequest = { assigneeUserId: string; dueDate?: string | null };

/** What changes about one task of a running process; a missing part stays as it is. */
export type TaskUpdateRequest = {
  title?: string | null;
  description?: string | null;
  dueDate?: string | null;
  assigneeKind?: TemplateAssigneeKind | null;
  assigneeUserId?: string | null;
};

export type LifecycleFile = { id: string; name: string; mimeType: string | null; sizeBytes: number };

export type ItemOverride = {
  templateItemId: string;
  removed: boolean;
  title?: string | null;
  description?: string | null;
  dueKind?: DueKind | null;
  offsetDays?: number | null;
  assigneeKind?: AssigneeKind | null;
  assigneeUserId?: string | null;
};

export type StartProcessRequest = {
  type: ProcessType;
  templateId: string;
  managerUserId: string | null;
  hireDate: string | null;
  email: string | null;
  items: ItemOverride[] | null;
  /** An offboarding: the last working day, when the termination has none yet. */
  lastDay?: string | null;
  mentorUserId?: string | null;
  /** With no mentor, what the template's mentor tasks become; GIVE_TO_MANAGER when not said. */
  mentorTasks?: MentorTasks | null;
  /** What the window asked for because the page's message uses it: written to the person's profile. */
  profile?: { jobId?: string | null; departmentId?: string | null; officeId?: string | null; managerId?: string | null } | null;
};

export type MentorTasks = "GIVE_TO_MANAGER" | "LEAVE_OUT";

export type PlannedTask = {
  templateItemId: string;
  position: number;
  kind: TaskKind;
  title: string;
  description: string | null;
  dueKind: DueKind;
  offsetDays: number | null;
  dueDate: string | null;
  assigneeKind: AssigneeKind;
  assigneeUserId: string | null;
  assigneeName: string | null;
  assigneeProblem: AssigneeProblem | null;
  config: TaskConfig;
  /** The template items this one waits for, among those the summary keeps. */
  waitsFor: string[];
  /** The assignee cannot do it as things stand — said, not refused. */
  accessProblem: AccessProblem | null;
  /** The day its offset gave, when that was a day off for its assignee. */
  dueMovedFrom?: string | null;
};

export type StartPreview = {
  type: ProcessType;
  target: Ref;
  templateId: string;
  templateName: string;
  anchorDate: string | null;
  hireDateRequired: boolean;
  emailRequired: boolean;
  manager: Ref | null;
  managerProblem: AssigneeProblem | null;
  tasks: PlannedTask[];
  mentor?: Ref | null;
  mentorProblem?: AssigneeProblem | null;
  /** The template's tasks for a mentor — what "Mentor's tasks" decides about when nobody is picked. */
  mentorTaskCount?: number;
  /** The fields the welcome message uses that the person has no value for and the reader may set. */
  emptyFields?: string[];
};

export type ProcessSummary = {
  id: string;
  type: ProcessType;
  status: ProcessStatus;
  target: Ref;
  manager: Ref | null;
  templateName: string;
  anchorDate: string;
  taskCount: number;
  openTaskCount: number;
  overdueTaskCount: number;
  closedAt: string | null;
  createdAt: string;
  doneTaskCount?: number;
  mentor?: Ref | null;
  /** The person's job and team, as far as the reader may see them. */
  targetJob?: string | null;
  targetTeam?: string | null;
  /** The reader is its onboarding manager. */
  managedByMe?: boolean;
  /** The reader manages it or has a task in it — the Mine chip. */
  mine?: boolean;
  /** The reader's own next open task in it. */
  myNextTask?: { id: string; title: string; dueDate: string | null } | null;
};

export type Process = {
  id: string;
  type: ProcessType;
  status: ProcessStatus;
  target: Ref;
  manager: Ref | null;
  mentor: Ref | null;
  templateName: string;
  templateVersion: number;
  anchorDate: string;
  anchorDrift: {
    from: string;
    to: string;
    /** The open tasks Move tasks would shift — those not set by hand. */
    openTaskCount: number;
    changes: { taskId: string; title: string; from: string | null; to: string | null }[];
  } | null;
  /** What the reader may do to it; all false for somebody who only follows it. */
  capabilities: ProcessCapabilities;
  tasks: Task[];
  /** A canceled process: how many tasks it had when it was canceled, which marked the open ones canceled too. */
  canceledOfTasks?: number | null;
  closedAt: string | null;
  createdAt: string;
  /** The joiner's link page; null once the person has an account. */
  link: ProcessLink | null;
  /** A canceled process: by somebody, or because the termination it was for was taken back. */
  cancelReason?: "MANUAL" | "TERMINATION_WITHDRAWN" | "REHIRE_WITHDRAWN" | null;
  /** The empty fields that keep the welcome message off the joiner's page. */
  messageWaitsFor?: string[];
};

/** canEdit: add or cancel a task, change the manager or mentor, keep dates or move tasks. canFinish: end it, early or not. */
export type ProcessCapabilities = { canEdit: boolean; canMoveDue: boolean; canReassign: boolean; canFinish: boolean; canDelete: boolean };

export type ProcessLink = { active: boolean; sentAt: string | null; openedAt: string | null; email: string | null };

export type ProcessDeleteImpact = {
  tasksDeleted: number;
  documentsKept: number;
  historyKept: boolean;
  /** Questionnaires answered in it — the person's, so they stay. */
  answersKept: number;
};

/** One of a joiner's forms on its own page. */
export type JoinerForm = { personName: string | null; companyName: string | null; form: FillForm };

/** A task on the joiner's link page: their own, due before day one. */
export type JoinerTask = {
  id: string;
  kind: TaskKind;
  title: string;
  description: string | null;
  status: TaskStatus;
  dueKind: DueKind;
  /** Days from the start date — "3 days after start"; null for "by the start day". */
  offsetDays: number | null;
  dueDate: string | null;
  fields: {
    id: string;
    name: string;
    type: string;
    isRequired: boolean;
    isFilled: boolean;
    options: { id: string; label: string }[];
  }[] | null;
  categoryName: string | null;
  materials: Material[];
  /** QUESTIONNAIRE: the form to fill in, while the task is open and has one. */
  form: FillForm | null;
};

/**
 * What the joiner's link answers. OPEN: the page. MOVED: the joiner has an account now — the first name, the company's
 * name and where to log in, nothing else. `preview` is HR's read-only look through the process.
 */
export type JoinerPage = {
  state: "OPEN" | "MOVED";
  firstName: string | null;
  companyName: string | null;
  startDate: string | null;
  tasks: JoinerTask[] | null;
  loginUrl: string | null;
  preview: boolean;
  /** What the company added beside the tasks; null when nothing is on. */
  extras?: JoinerPageExtras | null;
};

/** What somebody is to the joiner; `jobTitle` only for somebody with no role here. */
export type JoinerPagePerson = {
  name: string;
  role: "LINE_MANAGER" | "MENTOR" | "TEAM_LEAD" | "ONBOARDING_MANAGER" | null;
  jobTitle: string | null;
};
export type JoinerPageExtras = {
  /** `signedBy` null: the company signs. */
  welcome: { text: string; signedBy: JoinerPagePerson | null } | null;
  firstDay: { time: string; what: string; where: string | null }[];
  people: JoinerPagePerson[];
};

/** A handbook page an acknowledgement names, read through the link or HR's preview. `body` is the page's JSON. */
export type HandbookPageView = {
  id: string;
  title: string;
  icon: string | null;
  color: string | null;
  body: string;
  readMinutes: number;
  publishedAt: string | null;
};

/** Home's block for the person a running process is about: their own part of it. */
export type MyProcess = {
  id: string;
  type: ProcessType;
  status: ProcessStatus;
  anchorDate: string | null;
  manager: { id: string; name: string; avatarUrl: string | null } | null;
  mentor: { id: string; name: string; avatarUrl: string | null } | null;
  done: number;
  total: number;
  next: { id: string; kind: TaskKind; title: string; dueKind: DueKind; dueDate: string | null }[];
};

/** Every task kind, in the order a picker lists them. */
export const TASK_KINDS: TaskKind[] = [
  "TODO",
  "FILL_FIELDS",
  "DOCUMENT",
  "ACKNOWLEDGE",
  "QUESTIONNAIRE",
  "SIGN",
  "REVIEW",
  "NOMINATE_PEERS",
  "APPROVE_PEERS",
  "APPROVE_REVIEW",
  "APPROVE_AUTOMATION",
];

/** The kinds a template or process editor offers — every kind but a review's and its steps'. */
export const EDITABLE_TASK_KINDS = TASK_KINDS.filter(
  (k): k is EditableTaskKind => !isReviewTaskKind(k) && k !== "APPROVE_AUTOMATION",
);

/** A to-do that names a category requires a file of it, which closes it. */
export const requiresFile = (task: { kind: TaskKind; category?: Ref | null; categoryName?: string | null }) =>
  task.kind === "TODO" && Boolean(task.category ?? task.categoryName);

/** A task closed in one tick, with nothing to fill, attach or answer; any other opens its window. */
export const isOneTick = (task: Pick<Task, "kind" | "category">): boolean =>
  (task.kind === "TODO" && !requiresFile(task)) || task.kind === "ACKNOWLEDGE";

/** What a template may name — LINE_MANAGER is an automation's, never offered here. */
export const ASSIGNEE_KINDS: TemplateAssigneeKind[] = ["TARGET", "ONBOARDING_MANAGER", "MENTOR", "SPECIFIC_USER"];
