/** Forms, mirroring `FormDTOs.java` and `FormQuestion.java`. An answer is JSON as the question's type keeps it. */
import type { TextFieldCoverage } from "@/models/textFields";
import type { FilterDTO } from "@/models/user/fields";

export const FORM_CATEGORIES = ["ONBOARDING", "OFFBOARDING", "FEEDBACK", "REQUESTS", "EVENTS", "PERSONAL"] as const;
export type FormCategory = (typeof FORM_CATEGORIES)[number];

export type FormHeader = "NONE" | "COLOR" | "IMAGE";

/** `ACCENT` is the company's own colour; the rest are the eleven form colours. */
export const FORM_COLOURS = [
  "ACCENT", "#D2559A", "#8467CF", "#C46BC6", "#6E6FE0", "#5B8FE0",
  "#2FA898", "#8AA53A", "#C9A800", "#D99A2B", "#F08A3E", "#B07A5E",
] as const;

export const FORM_ICONS = [
  "TASK", "WAVING_HAND", "CALENDAR", "LAPTOP", "LOGOUT", "HEART", "CHAT", "STAR",
  "GIFT", "PINE_TREE", "PALM_TREE", "AIRPLANE", "HOME", "SHIELD", "MORTARBOARD", "PACKAGE",
] as const;
export type FormIcon = (typeof FORM_ICONS)[number];

export type FormLook = { colour: string; icon: string; header: FormHeader; headerFileId: string | null };

export const QUESTION_TYPES = [
  "SHORT_TEXT", "LONG_TEXT", "NUMBER", "DATE", "YES_NO",
  "SINGLE_CHOICE", "MULTIPLE_CHOICE", "PROFILE_FIELD", "SCALE", "FILE",
] as const;
export type QuestionType = (typeof QUESTION_TYPES)[number];

/** What an answer is shaped like: a profile field question answers in its field's shape. */
export type AnswerShape = "SHORT_TEXT" | "LONG_TEXT" | "NUMBER" | "DATE" | "YES_NO" | "SINGLE_CHOICE" | "MULTIPLE_CHOICE";

export type ScaleStyle = "NUMBERS" | "STARS";
export const SCALE_POINTS = 5;

export type FormQuestion = {
  id: string;
  type: QuestionType;
  label: string;
  description?: string | null;
  options?: string[] | null;
  required?: boolean | null;
  field?: { attributeId: string; name: string | null; shape: AnswerShape | null } | null;
  scale?: { style: ScaleStyle; low: string | null; high: string | null } | null;
  /** Shown only if the earlier question was answered so: `YES` / `NO`, or an option. */
  condition?: { questionId: string; answer: string; /** Only in the editor, while that option has no text: its place. */ optionIndex?: number } | null;
};

/** `category` null is "No category"; `hasAnswers` decides whether a form may be deleted or only archived. */
export type FormSummary = {
  id: string;
  name: string;
  category: FormCategory | null;
  look: FormLook;
  questionCount: number;
  timesSent: number;
  hasAnswers: boolean;
  archivedAt: string | null;
  updatedAt: string;
  /** A flow's or a template's own copy: the name of what uses it. Null for any other form. */
  usedBy?: string | null;
  /** Where it is used: `AUTOMATION:<id>` or `TEMPLATE:<id>`. */
  usedByRef?: string | null;
  createdBy?: string | null;
  /** It could be sent as it is. Optional only for the older fixtures. */
  ready?: boolean;
};

export type Form = {
  id: string;
  name: string;
  description: string | null;
  category: FormCategory | null;
  look: FormLook;
  questions: FormQuestion[];
  timesSent: number;
  hasAnswers: boolean;
  archivedAt: string | null;
  updatedAt: string;
  version: number;
  /** The one flow or process template this copy belongs to (`AUTOMATION:<id>`, `TEMPLATE:<id>`); null for the company's own. */
  usedBy?: string | null;
  createdBy?: string | null;
};

export type FormWrite = {
  name: string;
  description: string | null;
  category: FormCategory | null;
  colour: string;
  icon: string;
  header: FormHeader;
  headerFileId: string | null;
  questions: FormQuestion[];
  version?: number | null;
};

export type ProfileField = { attributeId: string; name: string; shape: AnswerShape; options: string[] };

export type FormFile = { id: string; name: string; size: number };

// ── sending ─────────────────────────────────────────────────────────────────────────────────────────

export type FormAudience = { everyone: boolean; userIds: string[]; filters: FilterDTO[]; label: string | null };

export type SendRequest = { to: FormAudience; dueOn: string | null; message: string | null; anonymous: boolean };

export type FormPerson = { id: string; name: string; avatarUrl: string | null; jobTitle: string | null; team: string | null };

export type AudiencePreview = { count: number; people: FormPerson[]; fields: TextFieldCoverage[] };

export type SendResult = { sendingId: string; count: number; only: FormPerson | null };

export type SendingTo = "EVERYONE" | "PERSON" | "GROUP";

export type SendingRow = {
  id: string;
  formId: string | null;
  name: string;
  /** Another sending of the same form exists: the row adds the month to the name. */
  repeated: boolean;
  look: FormLook;
  to: SendingTo;
  person: FormPerson | null;
  label: string | null;
  recipients: number;
  answered: number;
  dueOn: string | null;
  sentAt: string;
  closedAt: string | null;
  anonymous: boolean;
  remindable: number;
  fromProcess: boolean;
  /** Null when a process or a flow sent it. */
  sentBy?: string | null;
};

export type RemindResult = { count: number; firstName: string | null };

export type Sending = { row: SendingRow; waiting: number; message: string | null; mayRead: boolean };

// ── answers ─────────────────────────────────────────────────────────────────────────────────────────

export type Answer = unknown;

export type FileAnswer = { fileId: string; name: string; size: number };

export type AnswerCount = { answer: string; count: number };

export type AnswerSample = { person: FormPerson | null; value: Answer };

export type QuestionSummary = {
  questionId: string;
  type: QuestionType;
  label: string;
  answers: number;
  counts: AnswerCount[] | null;
  average: number | null;
  lowest: Answer | null;
  highest: Answer | null;
  samples: AnswerSample[] | null;
  /** Only on a scale question. */
  scaleStyle?: ScaleStyle | null;
};

export type AnswersSummary = { heldBack: boolean; minimum: number; questions: QuestionSummary[] };

export type SendingPerson = {
  recipientId: string;
  person: FormPerson | null;
  answered: boolean;
  answeredAt: string | null;
  remindable: boolean;
  /** The reader may open this person's answers. */
  mayRead: boolean;
};

export type QuestionAnswer = { questionId: string; type: QuestionType; label: string; value: Answer };

export type PersonAnswers = {
  recipientId: string;
  person: FormPerson | null;
  answeredAt: string | null;
  answers: QuestionAnswer[];
};

export type AllAnswers = { questionId: string; label: string; type: QuestionType; answers: AnswerSample[] };

// ── filling in ──────────────────────────────────────────────────────────────────────────────────────

export type Answers = Record<string, Answer>;

export type FillForm = {
  recipientId: string;
  name: string;
  description: string | null;
  look: FormLook;
  questions: FormQuestion[];
  dueOn: string | null;
  closedAt: string | null;
  answeredAt: string | null;
  answers: Answers;
  maxFileMb: number;
  /** Nobody is told who answered. */
  anonymous?: boolean;
  /** The questions whose answer here is what the reader's profile holds. */
  fromProfile?: string[];
};

/** What a form's personal link opens: the form, or only its address in the app once the person has an account. */
export type FormLinkView = {
  personName: string | null;
  companyName: string | null;
  form: FillForm | null;
  appUrl: string | null;
};

export type ProfileForm = {
  recipientId: string;
  sendingId: string;
  name: string;
  look: FormLook;
  answered: boolean;
  dueOn: string | null;
  answeredAt: string | null;
  closedAt: string | null;
  mayOpen: boolean;
  mayRead: boolean;
};
