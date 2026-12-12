/** Preboarding, onboarding and offboarding — templates, processes and tasks. */

export type ProcessType = "PREBOARDING" | "ONBOARDING" | "OFFBOARDING";
/**
 * TODO: a tick, and a file when it names a category. ACKNOWLEDGE: HR's material and "I have read it", only by
 * its assignee. QUESTIONNAIRE: questions defined on the template item.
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
/** LINE_MANAGER: a task an automation gave to "the manager" — it follows the reporting line; never in a template. */
export type TemplateAssigneeKind = "TARGET" | "ONBOARDING_MANAGER" | "SPECIFIC_USER";
export type AssigneeKind = TemplateAssigneeKind | "LINE_MANAGER";
/** WAITING: waits for other tasks of its process; its assignee is not told and does not see it yet. */
export type TaskStatus = "WAITING" | "OPEN" | "DONE" | "CANCELLED";
export type ProcessStatus = "PLANNED" | "IN_PROGRESS" | "COMPLETED" | "PARTIALLY_FAILED" | "CANCELLED";
/** Why a named person cannot take a task. */
export type AssigneeProblem = "MISSING" | "LEFT" | "NOT_STARTED_DRAFT";

/** A person or a thing a task names. A person (subject, assignee, completedBy, requestedBy) also carries their first name and photo. */
export type Ref = { id: string; name: string | null; firstName?: string | null; avatarUrl?: string | null };

/**
 * Where a task comes from — the "From" of the Tasks tab, the Tasks page and their Completed lists. Worked out by the server on read.
 */
export type TaskSource =
  | "PREBOARDING"
  | "ONBOARDING"
  | "OFFBOARDING"
  | "SIGNING"
  | "NOTE"
  | "DOCUMENT_REQUEST"
  | "MANUAL"
  | "APPROVAL"
  | "REVIEW"
  | "AUTOMATION";

/** A file (uploaded to `/lifecycle/files`) or a link HR attaches to a task for whoever does it. */
export type Material = {
  type: "FILE" | "LINK";
  fileId?: string | null;
  url?: string | null;
  name: string | null;
};

export type QuestionType =
  | "SHORT_TEXT"
  | "LONG_TEXT"
  | "NUMBER"
  | "DATE"
  | "YES_NO"
  | "SINGLE_CHOICE"
  | "MULTIPLE_CHOICE";

/** One question of a questionnaire. Its id is chosen by the editor and kept across saves. */
export type Question = {
  id: string;
  label: string;
  type: QuestionType;
  options?: string[] | null;
  required?: boolean | null;
};

export type TaskConfig = {
  attributeIds?: string[] | null;
  /** DOCUMENT: the file's category. TODO: when set, the to-do requires a file of this category. */
  categoryId?: string | null;
  materials?: Material[] | null;
  questions?: Question[] | null;
  /** SIGN: the template sent, and the signing it was sent in — the signing screen opens it. */
  templateId?: string | null;
  envelopeId?: string | null;
  /** DOCUMENT, a request: the file uploaded into it. */
  documentId?: string | null;
};

/** Why an assignee cannot do a task as things stand — a warning, not a refusal. */
export type AccessProblem = "CANNOT_EDIT_FIELDS" | "CANNOT_UPLOAD";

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
};

export type TemplateItem = {
  id: string;
  position: number;
  kind: TaskKind;
  title: string;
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
};

export type Template = {
  id: string;
  type: ProcessType;
  name: string;
  description: string | null;
  archivedAt: string | null;
  version: number;
  items: TemplateItem[];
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
  /** The keys of the items this one waits for (decision 10). */
  waitsFor?: string[];
};

export type TemplateWrite = {
  type: ProcessType;
  name: string;
  description: string | null;
  items: TemplateItemWrite[];
  /** On update, the version the editor was opened with; a stale one is refused with E00409. */
  version?: number;
};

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
  }[] | null;
  category: Ref | null;
  completedAt: string | null;
  /** WAITING: the tasks it still waits for — "Waiting for …". Empty otherwise. */
  waitingFor: Ref[];
  materials: Material[];
  /** QUESTIONNAIRE: what it asks; null for the other kinds. */
  questions: Question[] | null;
  commentCount: number;
  /** SIGN: the signing it was sent in — the signing screen opens it. */
  envelopeId?: string | null;
  /** A document request (no process): who asked — the box says "Asked by …". */
  requestedBy?: Ref | null;
  /** Where it comes from. Sent on every task; optional only for the older fixtures. */
  source?: TaskSource;
  /** The reader may do it now — its assignee, or MANAGE over its person. */
  canComplete?: boolean;
  /** The reader may move its due date. */
  canMoveDue?: boolean;
  /** DONE: who did it. */
  completedBy?: Ref | null;
  /** Part of an offboarding whose termination is not announced yet. */
  confidential?: boolean;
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
export type CreateTaskRequest = { title: string; subjectUserId: string; assigneeUserId: string | null; dueDate: string };

export type TaskComment = {
  id: string;
  author: Ref | null;
  body: string;
  createdAt: string;
  /** Written by whoever is reading. */
  mine: boolean;
};

/** A questionnaire answered — a row of the profile's Forms tab. */
export type QuestionnaireResponse = {
  id: string;
  title: string;
  processType: ProcessType | null;
  taskId: string | null;
  submittedBy: Ref | null;
  submittedAt: string;
  answers: { questionId: string; label: string; type: QuestionType; value: unknown }[];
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
};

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
  /** An offboarding on a termination still held in confidence: whoever is given a task learns of it. */
  confidential: boolean;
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
  archivedAt: string | null;
  createdAt: string;
};

export type Process = {
  id: string;
  type: ProcessType;
  status: ProcessStatus;
  target: Ref;
  manager: Ref | null;
  templateName: string;
  templateVersion: number;
  anchorDate: string;
  anchorDrift: {
    from: string;
    to: string;
    changes: { taskId: string; title: string; from: string | null; to: string | null }[];
  } | null;
  tasks: Task[];
  closedAt: string | null;
  archivedAt: string | null;
  createdAt: string;
  linkActive: boolean;
  /** Prepared for a termination not announced yet: seen only by its assignees and those who may terminate. */
  confidential: boolean;
};

export type ProcessDeleteImpact = {
  tasksDeleted: number;
  documentsKept: number;
  historyKept: boolean;
  /** Questionnaires answered in it — the person's, so they stay. */
  answersKept: number;
};

export type PreboardingPage = {
  firstName: string | null;
  companyName: string | null;
  startDate: string | null;
  tasks: {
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
    questions: Question[] | null;
    commentCount: number;
  }[];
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

/** What a template may name — LINE_MANAGER is an automation's, never offered here. */
export const ASSIGNEE_KINDS: TemplateAssigneeKind[] = ["TARGET", "ONBOARDING_MANAGER", "SPECIFIC_USER"];
