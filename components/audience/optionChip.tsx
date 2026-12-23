import * as React from "react";
import { TwoStepBadge, UserStatusBadge } from "@/components/ui/StatusBadge";
import { TagChip } from "@/components/ui/TagChip";
import type { FieldDTO } from "@/models/user/fields";

/**
 * A field's value as the chip the product draws it with elsewhere — the table's status chip, a coloured option's tag —
 * so a filter shows what the list shows. Undefined where the value is plain text everywhere.
 */
export const optionChip = (field: FieldDTO | null, id: string): React.ReactNode | undefined => {
  if (!field) return undefined;
  const option = field.options?.find((o) => o.id === id);
  if (!option) return undefined;
  if (field.id === "sys:status") return <UserStatusBadge status={option.value} size="sm" />;
  if (field.id === "sys:two_step") return <TwoStepBadge state={option.value} size="sm" />;
  return option.color ? <TagChip color={option.color} size="sm">{option.label ?? option.value}</TagChip> : undefined;
};
