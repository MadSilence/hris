import { AttributeDTO } from "@/api/modules/attributes/dto";
import type { AttributeGroupKey, ProfileSystemField } from "@/models/attribute";

export type AttributeGroupDTO = {
  id: string;
  name: string;
  description?: string | null;
  isSystem: boolean;
  systemKey?: AttributeGroupKey | null;
  sortOrder: number;
  createdAt: string;
  createdBy: string;
  updatedAt: string;
  updatedBy: string;
  /** Sent back by the edit form; a stale one is refused with E00409. */
  version?: number;
  icon?: string | null;
  sensitive?: boolean;
  systemFields?: ProfileSystemField[];
  attributes: AttributeDTO[];
};
