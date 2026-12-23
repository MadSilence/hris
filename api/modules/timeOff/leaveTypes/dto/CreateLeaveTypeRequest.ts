import { LeaveTypeCategory } from "@/api/modules/timeOff/leaveTypes/dto/LeaveTypeCategory";
import { LeaveTypeIcon } from "@/api/modules/timeOff/leaveTypes/dto/LeaveTypeIcon";

export interface CreateLeaveTypeRequest {
  name: string;
  description: string | null;
  category: LeaveTypeCategory | null;
  /** Left out: the category's own. */
  icon?: LeaveTypeIcon;
}
