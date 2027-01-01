import type { DelegationPersonRef } from "@/api/modules/delegations/dto";
import type { PickedUser } from "@/components/ui/UserPickerField/UserPickerField";

/** The person a delegation names, as the picker holds one: it knows them by one full name only. */
export const pickedDelegate = (ref: DelegationPersonRef | null): PickedUser | null => {
  if (!ref) return null;
  const [firstName, ...rest] = (ref.name ?? "").split(" ");
  return { id: ref.id, firstName: firstName || null, lastName: rest.join(" ") || null };
};
