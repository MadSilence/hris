"use client";

import * as React from "react";
import {
  UserRemove01Icon,
  ArrowDataTransferHorizontalIcon,
  Award01Icon,
  BeachIcon,
  BirthdayCakeIcon,
  Briefcase01Icon,
  Building03Icon,
  Calendar03Icon,
  CheckListIcon,
  CheckmarkCircle02Icon,
  Clock01Icon,
  ComputerIcon,
  File01Icon,
  FileTextIcon,
  FlashIcon,
  GiftIcon,
  GitBranchIcon,
  HourglassIcon,
  Logout03Icon,
  Mail01Icon,
  Notification01Icon,
  PartyIcon,
  PencilEdit02Icon,
  RepeatIcon,
  ShieldCheckIcon,
  SignatureIcon,
  StarIcon,
  Sun03Icon,
  Task01Icon,
  ThermometerIcon,
  UserAdd01Icon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";

import { Icon, type IconSvgElement } from "@/components/desact/icon";
import type { AutomationIconProps } from "@/components/modules/automations/contracts";
import type { AutomationStepType, TriggerSpec } from "@/models/automations";

/**
 * The icons a flow may be given, in the menu's order — the server accepts these codes and no others. A code keeps its
 * meaning when its drawing changes, so a flow that had it keeps it.
 */
export const AUTOMATION_ICONS = {
  sun: Sun03Icon,
  approval: CheckmarkCircle02Icon,
  "user-add": UserAdd01Icon,
  logout: Logout03Icon,
  document: FileTextIcon,
  signature: SignatureIcon,
  calendar: Calendar03Icon,
  bell: Notification01Icon,
  cake: BirthdayCakeIcon,
  party: PartyIcon,
  change: ArrowDataTransferHorizontalIcon,
  task: CheckListIcon,
} as const satisfies Record<string, IconSvgElement>;

export type AutomationIconCode = keyof typeof AUTOMATION_ICONS;

/**
 * Codes the menu once offered. A flow stored with one still shows it until somebody picks another; none of them can
 * be picked again.
 */
const RETIRED_ICONS: Record<string, IconSvgElement> = {
  users: UserGroupIcon,
  flash: FlashIcon,
  clock: Clock01Icon,
  repeat: RepeatIcon,
  beach: BeachIcon,
  thermometer: ThermometerIcon,
  computer: ComputerIcon,
  briefcase: Briefcase01Icon,
  building: Building03Icon,
  mail: Mail01Icon,
  shield: ShieldCheckIcon,
  edit: PencilEdit02Icon,
  gift: GiftIcon,
  award: Award01Icon,
  star: StarIcon,
};

export const isAutomationIconCode = (code: string | null | undefined): code is AutomationIconCode =>
  Boolean(code) && Object.prototype.hasOwnProperty.call(AUTOMATION_ICONS, code as string);

/** The icon a flow has before anybody picks one: what its trigger is about. */
export const defaultIconFor = (trigger: TriggerSpec | null | undefined): AutomationIconCode => {
  if (!trigger) return "bell";
  switch (trigger.type) {
    case "PERSON_HIRED":
      return "user-add";
    case "TERMINATION_SCHEDULED":
    case "LAST_WORKING_DAY_ARRIVES":
      return "logout";
    case "DATE_OFFSET":
      return trigger.field === "DATE_OF_BIRTH" ? "cake" : "calendar";
    case "JOINS_SEGMENT":
    case "FIELD_CHANGED":
      return "change";
    case "EVENT":
      return trigger.event === "PROCESS_COMPLETED" ? "task" : "sun";
    case "SCHEDULE":
      return "bell";
    case "PUBLIC_HOLIDAY":
      return "sun";
  }
};

/** The drawing of a stored code — one of the twelve or a retired one; null when it is neither. */
const drawingOf = (code: string | null | undefined): IconSvgElement | null => {
  if (isAutomationIconCode(code)) return AUTOMATION_ICONS[code];
  if (code && Object.prototype.hasOwnProperty.call(RETIRED_ICONS, code)) return RETIRED_ICONS[code];
  return null;
};

/** The icon before a "Starts when" line: a date, a schedule, or an event. */
export const triggerLineIcon = (trigger: TriggerSpec | null | undefined): IconSvgElement => {
  if (trigger?.type === "DATE_OFFSET" || trigger?.type === "PUBLIC_HOLIDAY") return Calendar03Icon;
  if (trigger?.type === "SCHEDULE") return Clock01Icon;
  return FlashIcon;
};

/** The icon of a step's kind, for a line that says what an automation does. */
export const STEP_TYPE_ICONS: Record<AutomationStepType, IconSvgElement> = {
  NOTIFY: Notification01Icon,
  SEND_EMAIL: Mail01Icon,
  CREATE_TASK: CheckmarkCircle02Icon,
  ASSIGN: UserAdd01Icon,
  UNASSIGN: UserAdd01Icon,
  GRANT_TIME_OFF_POLICY: BeachIcon,
  START_REVIEW: StarIcon,
  WAIT_UNTIL: HourglassIcon,
  REQUEST_APPROVAL: ShieldCheckIcon,
  SPLIT: GitBranchIcon,
  SIGN_DOCUMENT: SignatureIcon,
  SEND_FORM: Task01Icon,
  SEND_SURVEY: File01Icon,
  SET_INACTIVE: UserRemove01Icon,
};

/** An automation's icon: its own code, else its trigger's. Decoration — the name beside it says what it is. */
export const AutomationIcon: React.FC<AutomationIconProps & { className?: string }> = ({ icon, trigger, size = 20, className }) => {
  const drawing = drawingOf(icon) ?? AUTOMATION_ICONS[defaultIconFor(trigger)];
  return <Icon icon={drawing} size={size === 16 ? "sm" : "md"} className={className} />;
};
