import type { IconSvgElement } from "@hugeicons/react";
import { BeachIcon, Calendar03Icon, SentIcon, TaskAdd01Icon, UserAdd01Icon, WorkflowSquare03Icon } from "@hugeicons/core-free-icons";
import { canAccess, type EffectiveAccess } from "@/models/access";

/** An action that opens the same window as its button elsewhere. */
export type SearchWindowId = "requestTimeOff" | "addPerson" | "addTask" | "sendForm" | "startOnboarding";

/** What search can do as well as find. "My time off" opens the reader's own page rather than a window. */
export type SearchActionId = SearchWindowId | "myTimeOff";

export type SearchAction = { id: SearchActionId; icon: IconSvgElement };

/** In the order they are offered. Each can be run from anywhere. */
export const SEARCH_ACTIONS: readonly SearchAction[] = [
  { id: "requestTimeOff", icon: Calendar03Icon },
  { id: "myTimeOff", icon: BeachIcon },
  { id: "addPerson", icon: UserAdd01Icon },
  { id: "addTask", icon: TaskAdd01Icon },
  { id: "sendForm", icon: SentIcon },
  { id: "startOnboarding", icon: WorkflowSquare03Icon },
];

/**
 * Whether the reader may run an action — the right its button elsewhere asks for (UX only: the server decides).
 * Requesting time off also needs a balance to request from.
 */
export const mayRunSearchAction = (
  id: SearchActionId,
  access: EffectiveAccess | null | undefined,
  facts: { hasLeaveBalance: boolean },
): boolean => {
  switch (id) {
    case "requestTimeOff":
      return facts.hasLeaveBalance && canAccess({ access, resource: "PEOPLE.TIME_OFF", action: "EDIT" });
    case "myTimeOff":
      return canAccess({ access, resource: "PEOPLE.TIME_OFF", action: "VIEW" });
    case "addPerson":
      return canAccess({ access, resource: "PEOPLE.PROFILE", action: "EDIT" });
    case "addTask":
      return true;
    case "sendForm":
      return canAccess({ access, resource: "FORMS.FORM", action: "EDIT" });
    case "startOnboarding":
      return canAccess({ access, resource: "PEOPLE.LIFECYCLE_PROCESSES", action: "EDIT" });
  }
};

/** The actions each of whose term's words starts a word of the name: "time off", "add", "req ti". */
export const matchSearchActions = <A extends { label: string }>(actions: A[], term: string): A[] => {
  const words = term.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  return actions.filter((action) => {
    const own = action.label.toLowerCase().split(/\s+/);
    return words.every((word) => own.some((w) => w.startsWith(word)));
  });
};
