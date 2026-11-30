import { Calendar03Icon, CheckmarkCircle02Icon, Login03Icon, Logout03Icon } from "@hugeicons/core-free-icons";
import type { IconSvgElement } from "@/components/desact/icon";
import type { ProcessType } from "@/models/lifecycle";

/**
 * The process colours, product-wide (the Tasks package of 2026-11-30, "Changes to SPEC" 2; `--process-*` in
 * `styles/globals.css`): preboarding blue with Calendar03, onboarding green with Login03, offboarding the leave Bronze
 * with Logout03. A finished process is Mist with the green tick. Used by the Tasks tab's process lines, the profile
 * header's slot and Home › Processes.
 */
export const PROCESS_VISUALS: Record<ProcessType, { line: string; icon: IconSvgElement; iconClass: string; bar: string }> = {
  PREBOARDING: {
    line: "bg-process-preboarding-bg text-process-preboarding-text",
    icon: Calendar03Icon,
    iconClass: "text-process-preboarding-icon",
    bar: "bg-process-preboarding",
  },
  ONBOARDING: {
    line: "bg-process-onboarding-bg text-process-onboarding-text",
    icon: Login03Icon,
    iconClass: "text-process-onboarding-icon",
    bar: "bg-process-onboarding",
  },
  OFFBOARDING: {
    line: "bg-process-offboarding-bg text-process-offboarding-text",
    icon: Logout03Icon,
    iconClass: "text-process-offboarding-icon",
    bar: "bg-process-offboarding",
  },
};

export const FINISHED_PROCESS_VISUAL = {
  line: "bg-mist text-secondary",
  icon: CheckmarkCircle02Icon,
  iconClass: "text-status-approved-icon",
};
