import {
  Airplane01Icon,
  Baby02Icon,
  Beach02Icon,
  Book02Icon,
  Briefcase01Icon,
  Calendar03Icon,
  HandHelpingIcon,
  HeartAddIcon,
  Home11Icon,
  Medicine02Icon,
  MoneyRemove02Icon,
  Mortarboard02Icon,
  Sun03Icon,
} from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@/components/desact/icon";
import { LeaveTypeIcon } from "@/api/modules/timeOff/leaveTypes/dto";

export const LEAVE_TYPE_ICONS: Record<LeaveTypeIcon, IconSvgElement> = {
  [LeaveTypeIcon.Beach]: Beach02Icon,
  [LeaveTypeIcon.Medicine]: Medicine02Icon,
  [LeaveTypeIcon.Baby]: Baby02Icon,
  [LeaveTypeIcon.MoneyRemove]: MoneyRemove02Icon,
  [LeaveTypeIcon.Graduation]: Mortarboard02Icon,
  [LeaveTypeIcon.Book]: Book02Icon,
  [LeaveTypeIcon.Briefcase]: Briefcase01Icon,
  [LeaveTypeIcon.Airplane]: Airplane01Icon,
  [LeaveTypeIcon.Home]: Home11Icon,
  [LeaveTypeIcon.HeartAdd]: HeartAddIcon,
  [LeaveTypeIcon.Sun]: Sun03Icon,
  [LeaveTypeIcon.HelpingHand]: HandHelpingIcon,
  [LeaveTypeIcon.Calendar]: Calendar03Icon,
};

/** The twelve somebody can pick, in the picker's order; unpaid leave's own is not among them. */
export const PICKABLE_LEAVE_TYPE_ICONS: LeaveTypeIcon[] = [
  LeaveTypeIcon.Graduation, LeaveTypeIcon.Book, LeaveTypeIcon.Briefcase,
  LeaveTypeIcon.Airplane, LeaveTypeIcon.Home, LeaveTypeIcon.HeartAdd,
  LeaveTypeIcon.Baby, LeaveTypeIcon.Medicine, LeaveTypeIcon.Beach,
  LeaveTypeIcon.Sun, LeaveTypeIcon.HelpingHand, LeaveTypeIcon.Calendar,
];
