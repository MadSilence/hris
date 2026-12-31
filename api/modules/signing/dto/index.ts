import type { DocumentDTO } from "@/api/modules/documents/dto";

/** One signer of a signing, as the sender, the person's documents and the signers read it. A guest's token never leaves the server. */
export type EnvelopeSignerDTO = {
  id: string;
  /** 1–20; the same number signs at the same time, a lower one first. */
  order: number;
  /** "Employee", "Employer" — from the template; null for a plain PDF. */
  label: string | null;
  userId: string | null;
  name: string;
  /** The person's photo, drawn in the steps; null for a guest or somebody with none. */
  avatarUrl?: string | null;
  /** Hidden from other signers on a guest's page. */
  email: string | null;
  isGuest: boolean;
  status: "WAITING" | "PENDING" | "SIGNED" | "DECLINED";
  pendingSince: string | null;
  signedAt: string | null;
  declinedAt: string | null;
  declineReason: string | null;
  /** What this signer types before signing — only on their own screen. */
  fillIns?: FillIn[];
};

/** A place in the document only its signer can fill in. */
export type FillIn = {
  id: string;
  name: string;
  kind: "TEXT" | "EMAIL" | "PHONE" | "DATE" | "ADDRESS";
  profileField: string | null;
  /** As the document prints it; null while nobody has given it. */
  value: string | null;
  /** Taken from the profile or the signer's own email it is not asked for, and a typed one is ignored. */
  source: "TYPED" | "PROFILE" | "EMAIL" | null;
};

/** Typed values by the place's id; a day as ISO. */
export type FillInValues = Record<string, string>;
export type FillInProblem = { id: string; problem: "MISSING" | "INVALID" };

export type EnvelopeStatus = "SENT" | "COMPLETED" | "DECLINED" | "CANCELLED" | "EXPIRED";

/** A document out for signature — "a signing" on every screen. */
export type EnvelopeDTO = {
  id: string;
  title: string;
  status: EnvelopeStatus;
  subjectUserId: string | null;
  sourceDocumentId: string | null;
  signedDocumentId: string | null;
  templateId: string | null;
  documentHash: string | null;
  sentBy: string | null;
  sentAt: string;
  /** The due date: the signing expires then. */
  expiresAt: string;
  completedAt: string | null;
  closedAt: string | null;
  closeReason: string | null;
  signers: EnvelopeSignerDTO[];
  /** Who sent it, by name — on a signer's own screen. */
  sentByName?: string | null;
  sentByAvatarUrl?: string | null;
  /** Which of the signers the reader is — on a signer's own screen. */
  youSignerId?: string | null;
};

/** Who signs, in steps: a person in the company, or a guest by name and email. */
export type SignerInput = {
  key?: string | null;
  userId?: string | null;
  guestName?: string | null;
  guestEmail?: string | null;
  /** The step: the same number signs at the same time. */
  order: number;
  label?: string | null;
};

export type SendForSignatureRequest = {
  /** A PDF already in the person's Documents… */
  documentId?: string | null;
  /** …or a template made for the person on the spot. */
  templateId?: string | null;
  userId?: string | null;
  title?: string | null;
  signers?: SignerInput[];
  /** With a template: what was typed for the person's empty fields, by field key. */
  values?: Record<string, string | string[]>;
};

/** A document's signing history across all its signings, oldest first. */
export type SigningHistoryEvent = {
  kind: "SENT" | "SENT_AGAIN" | "SIGNED" | "DECLINED" | "CANCELLED" | "EXPIRED" | "COMPLETED";
  at: string;
  who: string | null;
  guest: boolean;
  comment: string | null;
  envelopeId: string;
};

/** What a guest's link opens: the signing, which of its signers they are, and whose colours. */
export type GuestSigningView = {
  envelope: EnvelopeDTO;
  signerId: string;
  companyName: string | null;
};

/** The phone hand-off: a one-time link, ten minutes. */
export type DrawingLink = { token: string; expiresAt: string };

/** The phone's drawing once it is sent, as a PNG data URL; null while there is none. */
export type DrawingPickup = { drawing: string | null; at: string | null };

/** The phone page: for which document, whose signature, in whose colours. */
export type DrawingHolder = { title: string; signerName: string; companyName: string | null; subdomain: string | null };

/** How a signer signs: the name typed (set in Marck Script), or drawn — a PNG data URL. */
export type SignatureSubmission = { code: string; signedName: string; browserToken: string; drawing?: string | null; values?: FillInValues };

// ── the Documents sidebar item ──────────────────────────────────────────────────────────────────────────

export type SectionSort = "NAME" | "PERSON" | "CATEGORY" | "EXPIRES" | "UPLOADED";

/** A file and whose it is; the person's photo is null when they have none. */
export type SectionDocumentRow = {
  document: DocumentDTO;
  personId: string;
  personName: string;
  personAvatarUrl?: string | null;
  /** The reader may send this person's files for signature and ask them for new ones. */
  mayAsk: boolean;
  outForSignature: boolean;
};

export type SectionDocumentsPage = { rows: SectionDocumentRow[]; total: number };

/** What every view of the Documents section is narrowed by. */
export type SectionFilterQuery = { q?: string; personIds?: string[]; categoryIds?: string[] };

export type SectionDocumentsQuery = SectionFilterQuery & {
  /** Only PDFs — the files that can be sent for signature. */
  pdfOnly?: boolean;
  sort?: SectionSort;
  asc?: boolean;
  offset?: number;
  size?: number;
};

export type SectionSigningRow = {
  envelope: EnvelopeDTO;
  personName: string;
  categoryId: string | null;
  /** The photo of the person the signing is about. */
  personAvatarUrl?: string | null;
  mayAsk: boolean;
};

export type DocumentRequestStatus = "WAITING" | "OVERDUE" | "UPLOADED";

export type DocumentRequestRow = {
  taskId: string;
  title: string;
  categoryId: string | null;
  personId: string;
  personName: string;
  uploaderId: string | null;
  uploaderName: string | null;
  askedById: string | null;
  askedByName: string | null;
  dueDate: string | null;
  status: DocumentRequestStatus;
  uploadedAt: string | null;
  documentId: string | null;
  /** The photos of the three people the row names; null for somebody with none. */
  personAvatarUrl?: string | null;
  uploaderAvatarUrl?: string | null;
  askedByAvatarUrl?: string | null;
};

export type SectionCounts = { all: number; expiring: number; signing: number; requests: number; /** Somebody besides the reader may be asked. */ mayAsk: boolean };

export type ExpiringRow = { document: DocumentDTO; personId: string; personName: string };

/**
 * One choice of the Person or Category filter, with how many documents it holds. A person carries their
 * photo; a picked person also their job and department for the strip — each absent when the reader may not
 * see that field.
 */
export type SectionFacet = {
  id: string;
  name: string;
  count: number;
  avatarUrl?: string | null;
  jobName?: string | null;
  departmentName?: string | null;
};

export type SectionFacets = { people: SectionFacet[]; categories: SectionFacet[] };

/** An Expiring row of the section: with the day it was asked for again, while that request is open. */
export type SectionExpiringRow = ExpiringRow & { askedOn: string | null; personAvatarUrl?: string | null; mayAsk: boolean };

// ── requests ───────────────────────────────────────────────────────────────────────────────────────────

/** Whom a request's note is for, before it is sent. */
export type NoteFieldsPayload = Pick<DocumentRequestPayload, "userIds" | "segment">;

export type DocumentRequestPayload = {
  userIds?: string[];
  segment?: unknown;
  categoryId?: string | null;
  title?: string | null;
  note?: string | null;
  dueDate?: string | null;
  /** Someone else uploads it for the person; only for one person. */
  uploaderId?: string | null;
  /** The folder of the document it replaces. */
  folderId?: string | null;
  /** The expiring document it replaces — the Expiring view then says "Asked on …". */
  replacesDocumentId?: string | null;
};

export type DocumentRequestResult = {
  taskIds: string[];
  skipped: { userId: string; reason: "NOT_FOUND" | "DRAFT" | "NO_ACCESS" | string }[];
};
export * from "./party";

/** One signer a template asks for. */
export type TemplateSigner = {
  key: string;
  kind: "PERSON" | "MANAGER" | "USER" | "GUEST";
  userId?: string | null;
  order?: number | null;
  label?: string | null;
};

/** A document template as Settings, the profile and the automations read it. */
export type DocumentTemplateDTO = {
  id: string;
  name: string;
  description: string | null;
  categoryId: string | null;
  fields: string[];
  signers: TemplateSigner[];
  requiresQes: boolean;
  envelopeExpiryDays: number;
  /** Set once it is put away: nothing new is made from it. */
  archivedAt?: string | null;
  /** What documents are made from; null until somebody publishes it. */
  published?: {
    number: number;
    at: string;
    byName: string | null;
    signers: TemplateSigner[];
    requiresQes: boolean;
    envelopeExpiryDays: number;
  } | null;
  /** The people the signers name, by id. */
  signerNames?: Record<string, string>;
  version: number | null;
  problems: unknown[];
  draftBody: string | null;
  currentVersion: number | null;
  draftAhead: boolean;
  draftUpdatedAt: string | null;
  draftProblems: unknown[];
};

/** Documents can be made from it: published, and not put away. */
export const isTemplateInUse = (template: Pick<DocumentTemplateDTO, "published" | "archivedAt">): boolean =>
  Boolean(template.published) && !template.archivedAt;
