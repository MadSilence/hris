import type { AttributeGroup } from "@/models/attribute/AttributeGroup";
import type { AttributeType } from "@/models/attribute/AttributeType";
import type { TagColor } from "@/lib/theme/tags";

/** Settings › Profile fields as it is read: every section with every field, hidden ones included. */
export type ProfileFields = {
  /** Sent back by the page's Save; a stale one is refused with E00409. */
  version: number;
  sections: AttributeGroup[];
};

export type ProfileFieldsOptionRequest = { id: string | null; value: string; color: TagColor | null };

export type ProfileFieldsFieldRequest = {
  /** `sys:…`, `derived:…` or `attr:<uuid>`; null for a new field. */
  id: string | null;
  name: string | null;
  type: AttributeType | null;
  block: number;
  required: boolean;
  hidden: boolean;
  sensitive: boolean;
  isUnique: boolean;
  hint: string | null;
  decScale: number | null;
  unit: string | null;
  currency: string | null;
  hideYear: boolean;
  minSelect: number | null;
  maxSelect: number | null;
  options: ProfileFieldsOptionRequest[] | null;
  objectFields: string | null;
};

export type ProfileFieldsSectionRequest = {
  id: string | null;
  name: string;
  icon: string | null;
  sensitive: boolean;
  hidden: boolean;
  fields: ProfileFieldsFieldRequest[];
};

/** The whole page: whatever the company has is here or is named as deleted, or the save is refused. */
export type ProfileFieldsRequest = {
  version: number;
  sections: ProfileFieldsSectionRequest[];
  deletedSections: string[];
  deletedFields: string[];
  /** Options taken off a choice that stays; one that is not here and not sent is kept. */
  deletedOptions: string[];
};
