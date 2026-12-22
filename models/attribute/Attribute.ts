import { AttributeType } from "@/models/attribute/AttributeType";
import { AttributeOption } from "@/models/attribute/AttributeOption";
import type { AttributeKey } from "@/models/attribute/systemKeys";

export type Attribute = {
  createdAt: string,
  updatedAt: string,
  createdBy: string | null,
  updatedBy: string | null,
  version: number,
  id: string,
  companyId: string,
  groupId: string,
  name: string,
  type: AttributeType,
  sortOrder: number,
  decScale: number | null,
  dateHideYear: boolean | null,
  isSystem: boolean,
  isUnique: boolean,
  /** A field seeded into one of noddo's sections; null on a company's own. */
  systemKey?: AttributeKey | null,
  /** Sensitive: no auto-granted access on create. */
  sensitive?: boolean,
  options?: AttributeOption[],
  required?: boolean,
  description?: string | null,
  defaultValue?: string | null,
  minValue?: number | null,
  maxValue?: number | null,
  onlyPositive?: boolean,
  minLength?: number | null,
  maxLength?: number | null,
  regex?: string | null,
  minDate?: string | null,
  maxDate?: string | null,
  minSelect?: number | null,
  maxSelect?: number | null,
  objectFields?: string | null,
  /** Off profiles, forms and lists; only a field noddo made can be. */
  hidden?: boolean,
  /** Fields of one block stand together, a thin line between blocks. */
  block?: number,
  /** NUMBER: what is written after the number ("days"). */
  unit?: string | null,
  /** MONEY: the currency a new amount starts in. */
  currency?: string | null,
}
