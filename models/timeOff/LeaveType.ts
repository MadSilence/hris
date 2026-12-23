import type {
  LeaveTypeCategory,
  LeaveTypeIcon,
  LeaveTypeStatus,
} from "@/api/modules/timeOff/leaveTypes/dto";

export interface LeaveType {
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
