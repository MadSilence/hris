import { LeaveTypeStatus } from "@/api/modules/timeOff/leaveTypes/dto/LeaveTypeStatus";
import { LeaveTypeCategory } from "@/api/modules/timeOff/leaveTypes/dto/LeaveTypeCategory";
import { LeaveTypeIcon } from "@/api/modules/timeOff/leaveTypes/dto/LeaveTypeIcon";

export interface LeaveTypeDTO {
  id: string;
  companyId: string;

  name: string;
  description: string | null;
  category: LeaveTypeCategory | null;
  icon: LeaveTypeIcon;
  /** Its place among the categories: the order of the tabs. */
  position: number;
  /** Archived, and nothing was ever put in it. Only the list says it. */
  deletable?: boolean | null;

  status: LeaveTypeStatus;

  archivedAt: string | null;
  archivedBy: string | null;

  createdAt: string;
  updatedAt: string;
  createdBy: string | null;
  updatedBy: string | null;

  version: number;
}
