import type React from "react";
import type { Messages } from "@/i18n/messages";
import { canAccess, isSystemOwner, type EffectiveAccess } from "@/models/access";
import type { HomeWidgetSize } from "@/models/home";
import type { ArrangeableWidget, HomeCategory, HomeRole } from "@/components/modules/home/layout";
import { WaitingOnYouWidget } from "./WaitingOnYouWidget";
import { TimeOffWidget } from "./TimeOffWidget";
import { NextTimeOffWidget } from "./NextTimeOffWidget";
import { WhosOutWidget } from "./WhosOutWidget";
import { ThisWeekWidget } from "./ThisWeekWidget";
import { MyTasksWidget } from "./MyTasksWidget";
import { ProcessesWidget } from "./ProcessesWidget";
import { AutomationsWidget } from "./AutomationsWidget";
import { ExpiringDocumentsWidget } from "./ExpiringDocumentsWidget";
import { ToSignWidget } from "./ToSignWidget";
import { MyTimeWidget } from "./MyTimeWidget";

type HomeWidgetName = keyof Messages["home"]["widgets"];
export type HomeWidgetTextKey = `widgets.${HomeWidgetName}.${"title" | "description"}`;

/** What the reader's own settings say of them beyond their rights; a fact not known yet hides nothing. */
export type HomeReader = { attendanceTracked?: boolean; hasTimeOffPolicy?: boolean };

/** What every widget is drawn with: its size, and whether it is a preview in Edit home's panel (nothing acts). */
export type HomeWidgetProps = { size: HomeWidgetSize; preview?: boolean };

export type HomeWidgetDefinition = ArrangeableWidget & {
  /** Stored in the person's arrangement — renaming one loses its place and size. */
  id: string;
  titleKey: HomeWidgetTextKey;
  descriptionKey: HomeWidgetTextKey;
  /** Its chip in Edit home's panel. */
  category: HomeCategory;
  /** It cannot be removed in Edit home. */
  locked?: boolean;
  /**
   * Whether this reader may see it — the same grant the widget's own reads check. UX only: the endpoints refuse on
   * their own, and a widget refused here is never drawn, never queried and never offered in the panel.
   */
  isAvailable: (access: EffectiveAccess | null, reader: HomeReader) => boolean;
  /**
   * The sizes this reader is offered, when they depend on who reads (Expiring documents: M only for a person who sees
   * only their own). Must keep `defaultSize`; `sizes` is the whole set, which a saved size is checked against here.
   */
  sizesFor?: (access: EffectiveAccess | null) => readonly HomeWidgetSize[];
  Component: React.FC<HomeWidgetProps>;
};

const everyone = () => true;

/** Whether the reader sees documents beyond their own: a System Owner, or any documents VIEW scope other than SELF. */
export const seesOthersDocuments = (access: EffectiveAccess | null): boolean =>
  isSystemOwner(access) || (access?.permissions?.["PEOPLE.DOCUMENTS"]?.VIEW ?? []).some((scope) => scope !== "SELF");
const can = (resource: Parameters<typeof canAccess>[0]["resource"], action: Parameters<typeof canAccess>[0]["action"]) =>
  (access: EffectiveAccess | null) => canAccess({ access, resource, action });

export const HOME_WIDGETS: HomeWidgetDefinition[] = [
  {
    id: "waiting-on-you",
    titleKey: "widgets.waitingOnYou.title",
    descriptionKey: "widgets.waitingOnYou.description",
    category: "FOR_ME",
    sizes: ["S", "M", "L"],
    defaultSize: "L",
    locked: true,
    // Everyone may be waited on — a task, an approval, a run to look at; each source reads only what it may.
    isAvailable: everyone,
    Component: WaitingOnYouWidget,
  },
  {
    id: "my-time-off",
    titleKey: "widgets.timeOff.title",
    descriptionKey: "widgets.timeOff.description",
    category: "FOR_ME",
    sizes: ["S", "M", "L"],
    defaultSize: "M",
    isAvailable: can("PEOPLE.TIME_OFF", "VIEW"),
    Component: TimeOffWidget,
  },
  {
    id: "next-time-off",
    titleKey: "widgets.nextTimeOff.title",
    descriptionKey: "widgets.nextTimeOff.description",
    category: "FOR_ME",
    sizes: ["S", "M"],
    defaultSize: "S",
    isAvailable: (access, reader) => can("PEOPLE.TIME_OFF", "VIEW")(access) && reader.hasTimeOffPolicy !== false,
    Component: NextTimeOffWidget,
  },
  {
    id: "my-time",
    titleKey: "widgets.myTime.title",
    descriptionKey: "widgets.myTime.description",
    category: "FOR_ME",
    sizes: ["S", "M", "L"],
    defaultSize: "M",
    // Logging one's own hours, for a person whose hours are counted. The widget's own read still says so if not.
    isAvailable: (access, reader) => can("PEOPLE.ATTENDANCE", "EDIT")(access) && reader.attendanceTracked !== false,
    Component: MyTimeWidget,
  },
  {
    id: "to-sign",
    titleKey: "widgets.toSign.title",
    descriptionKey: "widgets.toSign.description",
    category: "FOR_ME",
    sizes: ["S", "M", "L"],
    defaultSize: "S",
    // Anybody may be asked to sign; the list is the reader's own (`/me/actions`).
    isAvailable: everyone,
    Component: ToSignWidget,
  },
  {
    id: "my-tasks",
    titleKey: "widgets.myTasks.title",
    descriptionKey: "widgets.myTasks.description",
    category: "FOR_ME",
    sizes: ["S", "M", "L"],
    defaultSize: "L",
    isAvailable: everyone,
    Component: MyTasksWidget,
  },
  {
    id: "whos-out",
    titleKey: "widgets.whosOut.title",
    descriptionKey: "widgets.whosOut.description",
    category: "MY_TEAM",
    sizes: ["S", "M", "L"],
    defaultSize: "L",
    isAvailable: can("PEOPLE.CALENDAR", "VIEW"),
    Component: WhosOutWidget,
  },
  {
    id: "celebrations",
    titleKey: "widgets.thisWeek.title",
    descriptionKey: "widgets.thisWeek.description",
    category: "COMPANY",
    sizes: ["S", "M", "L"],
    defaultSize: "M",
    isAvailable: can("PEOPLE.PROFILE", "VIEW"),
    Component: ThisWeekWidget,
  },
  {
    id: "processes",
    titleKey: "widgets.processes.title",
    descriptionKey: "widgets.processes.description",
    category: "COMPANY",
    sizes: ["S", "M", "L"],
    defaultSize: "M",
    isAvailable: can("PEOPLE.LIFECYCLE_PROCESSES", "VIEW"),
    Component: ProcessesWidget,
  },
  {
    id: "automations",
    titleKey: "widgets.automations.title",
    descriptionKey: "widgets.automations.description",
    category: "COMPANY",
    sizes: ["S", "M", "L"],
    defaultSize: "M",
    isAvailable: can("SETTINGS.AUTOMATIONS", "VIEW"),
    Component: AutomationsWidget,
  },
  {
    id: "expiring-documents",
    titleKey: "widgets.expiringDocuments.title",
    descriptionKey: "widgets.expiringDocuments.description",
    category: "COMPANY",
    sizes: ["S", "M", "L"],
    defaultSize: "M",
    // The list's own read refuses without it; within the reader's scope — their own documents for the person.
    isAvailable: can("PEOPLE.DOCUMENTS", "VIEW"),
    // S · M · L for those who see others' documents, M for the person, who has only a few of their own.
    sizesFor: (access) => (seesOthersDocuments(access) ? ["S", "M", "L"] : ["M"]),
    Component: ExpiringDocumentsWidget,
  },
];

/** The widgets this reader may have, each with the sizes this reader is offered. */
export const availableWidgets = (access: EffectiveAccess | null, reader: HomeReader = {}): HomeWidgetDefinition[] =>
  HOME_WIDGETS.filter((widget) => widget.isAvailable(access, reader)).map((widget) =>
    widget.sizesFor ? { ...widget, sizes: widget.sizesFor(access) } : widget,
  );

/**
 * Which default home a reader starts with: HR runs processes or automations; a manager sees somebody's leave beyond
 * their own (not profiles — the seeded employee sees every profile); everybody else is an employee.
 */
export const homeRoleOf = (access: EffectiveAccess | null): HomeRole => {
  if (!access) return "EMPLOYEE";
  if (isSystemOwner(access)) return "HR";
  if (canAccess({ access, resource: "PEOPLE.LIFECYCLE_PROCESSES", action: "VIEW" })
    || canAccess({ access, resource: "SETTINGS.AUTOMATIONS", action: "VIEW" })) return "HR";
  const leaveScopes = access.permissions?.["PEOPLE.TIME_OFF"]?.VIEW ?? [];
  return leaveScopes.some((scope) => scope !== "SELF") ? "MANAGER" : "EMPLOYEE";
};
