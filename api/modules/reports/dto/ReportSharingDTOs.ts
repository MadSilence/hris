import type { ReportTime } from "./ReportDefinition";
import type { ReportResult } from "./ReportResult";

/**
 * Mirrors `ReportShareService` and `ReportPublicationService` on the backend: sharing a report inside the
 * company, and publishing a frozen snapshot outside it.
 */

export type ReportGranteeType = "PERSON" | "TEAM" | "DEPARTMENT" | "ROLE";

export type ReportSharePermission = "VIEW" | "EDIT";

export type ReportGrantee = {
  granteeType: ReportGranteeType;
  granteeId: string;
  permission: ReportSharePermission;
};

export type ReportShareRequest = {
  grantees: ReportGrantee[];
};

export type ReportUpdateShareRequest = {
  permission: ReportSharePermission;
};

export type ReportShareDTO = {
  id: string;
  granteeType: ReportGranteeType;
  granteeId: string;
  /** The grantee's name today; null when it no longer exists. */
  granteeName: string | null;
  permission: ReportSharePermission;
  createdAt: string;
  /** A person's job title; null for a group. */
  subtitle?: string | null;
  /** For a team, department or role: how many people the share reaches today; null for a person. */
  memberCount?: number | null;
  /** A person's photo today; null for a group or a person without one. */
  avatarUrl?: string | null;
  /** A person's given name, for the note under their row. */
  firstName?: string | null;
  /** A person who reaches fewer people than the owner, so sees fewer behind each number; null for a group. */
  seesLess?: boolean | null;
};

/** How many recipients may see a field of the report on nobody — it is left out of their result. */
export type ReportShareHiddenFieldDTO = {
  fieldId: string;
  label: string;
  peopleCount: number;
  sampleNames: string[];
};

/** `POST /reports/{id}/shares/preview` — what sharing with these grantees would mean. Reads only. */
export type ReportSharePreviewDTO = {
  recipientCount: number;
  /** Recipients who cannot open reports, or people, at all. */
  noAccessCount: number;
  /** Recipients who may open reports but not what this one counts: leave, pay, hours. */
  noDatasetCount: number;
  hiddenFields: ReportShareHiddenFieldDTO[];
};

export type ReportPublishRequest = {
  title?: string | null;
  /** The fields that may leave — dimensions, columns and the fields measures are taken over. */
  fields?: string[] | null;
  /** 1 to 90; 30 when absent. */
  expiresInDays?: number | null;
  time?: ReportTime | null;
  /** A second, explicit yes to publishing a list of named people. */
  confirmPeople?: boolean | null;
  /** A second, explicit yes to publishing money or a sensitive field. */
  confirmSensitive?: boolean | null;
};

/** `token` is worked out again from the publication's id, so the link can be copied at any time. `path` is `/public/reports/{token}`. */
export type ReportPublishedDTO = {
  id: string;
  token: string;
  path: string;
  expiresAt: string;
};

export type ReportPublicationState = "LIVE" | "REVOKED" | "EXPIRED";

export type ReportPublicationDTO = {
  id: string;
  reportId: string;
  title: string;
  asOf: string | null;
  expiresAt: string;
  revokedAt: string | null;
  viewCount: number;
  lastViewedAt: string | null;
  createdAt: string;
  publishedBy: string | null;
  state: ReportPublicationState;
  /** The link's token, rebuilt from the id: "Copy link" works after a reload. Always sent by the server. */
  token?: string | null;
  path?: string | null;
};

/** What a public link shows: the snapshot while it is live, its state otherwise. */
export type ReportPublicDTO = {
  state: ReportPublicationState | "NOT_FOUND";
  title: string | null;
  asOf: string | null;
  publishedAt: string | null;
  expiresAt: string | null;
  result: ReportResult | null;
};

/** `PATCH /reports/publications/{id}` — a link's new end date (`YYYY-MM-DD`, it ends as that day ends, UTC), 90 days at most. */
export type ReportPublicationEndRequest = {
  expiresAt: string;
};
