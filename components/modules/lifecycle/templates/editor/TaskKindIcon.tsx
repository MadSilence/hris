import { BookOpen01Icon, CheckmarkCircle02Icon, InputTextIcon, ShieldCheckIcon, SignatureIcon, Task01Icon, TaskDone01Icon, Upload04Icon, UserAdd01Icon, UserCheck01Icon } from "@hugeicons/core-free-icons";
import type { TaskKind } from "@/models/lifecycle";
import type { IconSvgElement } from "@/components/desact/icon";

/** A task's kind is an icon, not a colour — colour is kept for status. */
export const TASK_KIND_ICON: Record<TaskKind, IconSvgElement> = {
  TODO: CheckmarkCircle02Icon,
  FILL_FIELDS: InputTextIcon,
  DOCUMENT: Upload04Icon,
  ACKNOWLEDGE: BookOpen01Icon,
  QUESTIONNAIRE: Task01Icon,
  REVIEW: TaskDone01Icon,
  NOMINATE_PEERS: UserAdd01Icon,
  APPROVE_PEERS: UserCheck01Icon,
  APPROVE_REVIEW: ShieldCheckIcon,
  APPROVE_AUTOMATION: ShieldCheckIcon,
  SIGN: SignatureIcon,
};
