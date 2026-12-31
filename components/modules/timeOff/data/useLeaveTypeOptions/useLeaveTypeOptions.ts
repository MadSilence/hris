import { LeaveTypeStatus } from "@/api/modules/timeOff/leaveTypes/dto";
import { useLeaveTypes } from "@/components/modules/timeOff/data/useLeaveTypes";

/** The time off types that may be picked: the ones in use, and an archived one that is `chosen` already. */
export const useLeaveTypeOptions = (chosen: readonly (string | null | undefined)[]) => {
  const query = useLeaveTypes();
  const types = (query.data ?? []).filter((type) => type.status !== LeaveTypeStatus.Archived || chosen.includes(type.id));
  return { query, types };
};
