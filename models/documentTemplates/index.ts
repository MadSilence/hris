/** A company's document templates: a text with fields, who signs it, and its published versions. */

export type SignerKind = "PERSON" | "MANAGER" | "USER" | "GUEST";

/** `key` ties a signer to their place in the text; equal `order` means together. */
export type TemplateSigner = {
  key: string;
  kind: SignerKind;
  userId: string | null;
  order: number;
  label: string | null;
};

export const TEMPLATE_PROBLEM_KINDS = [
  "FIELD_GONE",
  "SIGNER_NOT_CHOSEN",
  "SIGNER_NO_PLACE",
  "SIGNER_SIGNS_TWICE",
  "NOBODY_SIGNS_HERE",
  "FILL_IN_NO_NAME",
  "FILL_IN_NO_SIGNER",
  "FILL_IN_FIELD_GONE",
  "WORD_TO_WRITE",
] as const;

/** `key` is the field, the signer or the fill-in the problem is about; `name` how it reads. */
export type TemplateProblem = {
  kind: (typeof TEMPLATE_PROBLEM_KINDS)[number];
  key: string | null;
  name: string | null;
  places: { blockId: string | null; position: number }[];
};

export type PublishedTemplate = {
  number: number;
  at: string;
  byName: string | null;
  signers: TemplateSigner[];
  requiresQes: boolean;
  envelopeExpiryDays: number;
};

/** The signers and the terms at the top are the draft's; `published` holds what documents are made from. */
export type DocumentTemplate = {
  id: string;
  name: string;
  description: string | null;
  categoryId: string | null;
  fields: string[];
  signers: TemplateSigner[];
  /** Signed on paper, outside noddo. */
  requiresQes: boolean;
  envelopeExpiryDays: number;
  archivedAt: string | null;
  archivedByName: string | null;
  version: number;
  problems: TemplateProblem[];
  draftBody: string | null;
  currentVersion: number | null;
  draftAhead: boolean;
  draftUpdatedAt: string | null;
  draftProblems: TemplateProblem[];
  published: PublishedTemplate | null;
  signerNames: Record<string, string>;
  /** Blanks an import found that are still in the draft. */
  blanks: number;
  /** What of the imported file could not come with it. */
  leftOut: LeftOut[];
  /** noddo AI is writing the draft; nobody edits it until it is done. */
  writing: boolean;
};

/** Documents can be made from it: published, and not put away. */
export const isTemplateInUse = (template: Pick<DocumentTemplate, "published" | "archivedAt">): boolean =>
  Boolean(template.published) && !template.archivedAt;

/** What can go out for signature: in use, signed by somebody, and signed in noddo rather than on paper. */
export const canBeSigned = (template: Pick<DocumentTemplate, "published" | "archivedAt">): boolean =>
  isTemplateInUse(template) && (template.published?.signers.length ?? 0) > 0 && !template.published?.requiresQes;

/** The guests a published template asks to sign, in their order. */
export const guestsOf = (template: DocumentTemplate | null): TemplateSigner[] =>
  (template?.published?.signers ?? []).filter((signer) => signer.kind === "GUEST");

export const LEFT_OUT_KINDS = [
  "IMAGES",
  "HEADER",
  "FOOTER",
  "STRIKETHROUGH",
  "TRACKED_CHANGES",
  "COMMENTS",
  "FOOTNOTES",
  "LINKS",
  "TEXT_BOXES",
  "CONTENT_CONTROLS",
  "NESTED_TABLES",
  "SIGNATURE_MARKS",
] as const;
export type LeftOut = { kind: (typeof LEFT_OUT_KINDS)[number]; count: number };

/** A document being read into a template; one that is read is a template and leaves the list. */
export type TemplateImport = {
  id: string;
  fileName: string;
  status: "READING" | "DONE" | "FAILED";
  errorCode: string | null;
  leftOut: LeftOut[];
  templateId: string | null;
};

export type TemplateVersion = {
  number: number;
  body: string;
  note: string | null;
  publishedAt: string;
  publishedBy: string | null;
  publishedByName: string | null;
  signers: TemplateSigner[];
  signerNames: Record<string, string>;
  requiresQes: boolean;
  envelopeExpiryDays: number;
};

/** What would be touched by archiving or deleting: the flows are paused. */
export type TemplateImpact = {
  automations: string[];
  processTemplates: { id: string; name: string }[];
  tasks: number;
  legalEntities: string[];
};

/**
 * One field a text may use, as the reader sees it for a person. `name` is set for a company's own field; a system one
 * is named by the screen. `fill` says what typing an empty value here would do.
 */
export type TemplateField = {
  key: string;
  name: string | null;
  state: "FILLED" | "EMPTY" | "HIDDEN" | "UNKNOWN";
  value: string | null;
  fill: "SAVES" | "ASKS" | "NOT_ALLOWED" | "ELSEWHERE" | null;
  type: string | null;
  options: { id: string; name: string }[];
};

export const FILL_IN_KINDS = ["text", "email", "phone", "date", "address"] as const;
export type FillInKind = (typeof FILL_IN_KINDS)[number];

export type TemplateFillIn = {
  id: string;
  name: string | null;
  kind: FillInKind;
  signer: string | null;
  profileField: string | null;
};

/** What the published version needs for one person, before a document is made. */
export type TemplateReadiness = {
  version: number;
  publishedAt: string;
  fields: TemplateField[];
  signers: { key: string; kind: SignerKind; label: string | null; order: number; person: { id: string; name: string } | null }[];
  requiresQes: boolean;
  envelopeExpiryDays: number;
  fillIns: TemplateFillIn[];
  /** The published text. */
  body: string;
};

/** Typed values by field key: a date, a text, an option's id or several. */
export type TypedValues = Record<string, string | string[]>;

export type TemplateCreate = { name: string; description?: string | null; categoryId?: string | null; body?: string };

export type TemplatePatch = {
  name?: string;
  categoryId?: string | null;
  clearCategory?: boolean;
  signers?: TemplateSigner[];
  requiresQes?: boolean;
  envelopeExpiryDays?: number;
  version: number;
};

export type TemplateDraft = { body: string; signers?: TemplateSigner[]; version: number };

/** A text drafted outside the editor, to be made into a template. */
export type DraftedTemplate = { name: string; categoryId: string | null; body: string; signers: TemplateSigner[] };
