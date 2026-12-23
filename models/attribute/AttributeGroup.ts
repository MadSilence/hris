import { Attribute } from "@/models/attribute/Attribute";
import type { AttributeGroupKey } from "@/models/attribute/systemKeys";

/** A built-in field's place in the profile, and what the company set on it. */
export type ProfileSystemField = {
  fieldId: string;
  /** Shared with the section's attributes. */
  sortOrder: number;
  block: number;
  hidden: boolean;
  required: boolean;
  canHide: boolean;
  canRequire: boolean;
};

export type AttributeGroup = {
  id: string;
  name: string;
  description?: string | null;
  isSystem: boolean;
  /** One of noddo's own sections; null for a section the company made. */
  systemKey?: AttributeGroupKey | null;
  sortOrder: number;
  createdAt: string;
  createdBy: string;
  updatedAt: string;
  /** Sent back by the edit form; a stale one is refused with E00409. */
  version?: number;
  /** A name of `SECTION_ICONS`; null for the section's own. */
  icon?: string | null;
  sensitive?: boolean;
  /** Off every profile with all its fields; only Settings › Profile fields reads such a section. */
  hidden?: boolean;
  systemFields?: ProfileSystemField[];
  attributes: Attribute[];
}
