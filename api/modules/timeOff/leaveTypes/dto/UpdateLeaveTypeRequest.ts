import { LeaveTypeCategory } from "@/api/modules/timeOff/leaveTypes/dto/LeaveTypeCategory";
import { LeaveTypeIcon } from "@/api/modules/timeOff/leaveTypes/dto/LeaveTypeIcon";

export interface UpdateLeaveTypeRequest {
  name: string;
  description: string | null;
  /** Null leaves it as it is. */
  category: LeaveTypeCategory | null;
  /** Left out: stays as it is. */
  icon?: LeaveTypeIcon;
  /** The version the form was opened with; the backend refuses a stale one with E00409. */
  version?: number;
}
