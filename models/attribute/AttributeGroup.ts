import { Attribute } from "@/models/attribute/Attribute";
import type { AttributeGroupKey } from "@/models/attribute/systemKeys";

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
  attributes: Attribute[];
}
