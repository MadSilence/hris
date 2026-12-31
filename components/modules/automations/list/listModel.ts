import { stoppedByItself } from "@/components/modules/automations/shared";
import type { AutomationSummary } from "@/models/automations";

/** The kind chips: an agent is a flow with an AI step; everything the server keeps today is a flow. */
export type KindChip = "ALL" | "AGENT" | "FLOW";
export const KIND_CHIPS: KindChip[] = ["ALL", "AGENT", "FLOW"];

/** The Status menu, STOPPED being a flow that stopped by itself: the statuses a card outside the archive can have; the archive is its own view. */
export type StatusFilter = "ALL" | "ACTIVE" | "STOPPED" | "PAUSED" | "DRAFT";
export const STATUS_FILTERS: StatusFilter[] = ["ALL", "ACTIVE", "STOPPED", "PAUSED", "DRAFT"];

export type ListFilters = { q: string; kind: KindChip; status: StatusFilter };

export const EMPTY_FILTERS: ListFilters = { q: "", kind: "ALL", status: "ALL" };

export const isFiltered = (filters: ListFilters) =>
  filters.q.trim() !== "" || filters.kind !== "ALL" || filters.status !== "ALL";

/** An agent is on or paused; it is never a draft. */
export const agentMatchesStatus = (agentStatus: "on" | "paused", status: StatusFilter): boolean =>
  status === "ALL" || (status === "ACTIVE" ? agentStatus === "on" : status === "PAUSED" && agentStatus === "paused");

/** Mine is what the reader owns; Company is everything they may see. */
export type ListScope = "mine" | "company";

export const inScope = (automations: AutomationSummary[], scope: ListScope, viewerId: string | null | undefined) =>
  scope === "company" ? automations : automations.filter((automation) => !!viewerId && automation.owner?.id === viewerId);

/** The cards a filter leaves, in the server's order — with one just duplicated put first. */
export const filterAutomations = (
  automations: AutomationSummary[],
  filters: ListFilters,
  firstId: string | null = null,
): AutomationSummary[] => {
  const q = filters.q.trim().toLowerCase();
  const kept = automations.filter((automation) => {
    if (filters.kind === "AGENT") return false;
    if (filters.status !== "ALL" && (stoppedByItself(automation) ? "STOPPED" : automation.status) !== filters.status) return false;
    if (!q) return true;
    return [automation.name, automation.description ?? "", automation.owner?.name ?? ""].some((text) =>
      text.toLowerCase().includes(q),
    );
  });
  if (!firstId) return kept;
  const first = kept.find((automation) => automation.id === firstId);
  return first ? [first, ...kept.filter((automation) => automation.id !== firstId)] : kept;
};

export type MenuItem =
  | "edit"
  | "duplicate"
  | "turnOff"
  | "turnOn"
  | "runHistory"
  | "changeOwner"
  | "archive"
  | "delete"
  | "unarchive";

/** The ⋯ menu shows only what applies; a draft that ran is archived, not deleted. */
export const menuFor = (automation: AutomationSummary): MenuItem[] => {
  switch (automation.status) {
    case "ACTIVE":
      return ["edit", "duplicate", "turnOff", "runHistory", "changeOwner", "archive"];
    case "PAUSED":
      return ["edit", "duplicate", "turnOn", "runHistory", "changeOwner", "archive"];
    case "DRAFT":
      return automation.runs > 0
        ? ["edit", "duplicate", "changeOwner", "archive"]
        : ["edit", "duplicate", "changeOwner", "delete"];
    case "ARCHIVED":
      return ["unarchive", "duplicate", "runHistory"];
  }
};

/** The one button a paused card carries: whose problem it is decides what fixes it. */
export type PauseFix = "makeMeOwner" | "fixStep" | "turnOn";

export const pauseFixFor = (automation: AutomationSummary, viewerId?: string | null): PauseFix | null => {
  // A draft is its owner's alone; once they have left, it waits for somebody to make it theirs.
  if (automation.status === "DRAFT") return automation.ownerGone ? "makeMeOwner" : null;
  if (automation.status !== "PAUSED" || !automation.pause) return null;
  switch (automation.pause.reason) {
    case "OWNER_LEFT":
    case "OWNER_BLOCKED":
      return "makeMeOwner";
    case "OWNER_LACKS_RIGHT":
      // The owner who lost the right is the one person the server refuses to make the owner again:
      // a button that can only fail is worse than none; the sentence says what to do.
      return isPausedOwner(automation, viewerId) ? null : "makeMeOwner";
    case "TARGET_GONE":
      return "fixStep";
    case "MANUAL":
      return "turnOn";
  }
};

/** The reader is the owner whose missing right paused it — told so in their own words, offered no take-over. */
export const isPausedOwner = (automation: AutomationSummary, viewerId?: string | null): boolean =>
  automation.pause?.reason === "OWNER_LACKS_RIGHT" && !!viewerId && automation.owner?.id === viewerId;

// ── where things open ─────────────────────────────────────────────────────────────────────────

export const automationsHref = {
  list: "/automations",
  open: (id: string) => `/automations/${id}`,
  edit: (id: string) => `/automations/${id}?edit=1`,
  turnOn: (id: string) => `/automations/${id}?turnOn=1`,
  fixStep: (id: string, stepId: string | null) =>
    stepId ? `/automations/${id}?step=${encodeURIComponent(stepId)}` : `/automations/${id}?edit=1`,
  run: (id: string, runId: string) => `/automations/${id}?run=${encodeURIComponent(runId)}`,
  activity: (automationId?: string | null) =>
    automationId ? `/automations?tab=activity&automation=${encodeURIComponent(automationId)}` : "/automations?tab=activity",
  /** "See why" on a card: Activity for this automation, the failures, and the failed run open. */
  seeWhy: (automationId: string, runId?: string | null) =>
    runId
      ? `/automations?tab=activity&automation=${encodeURIComponent(automationId)}&chip=FAILED&run=${encodeURIComponent(runId)}`
      : `/automations?tab=activity&automation=${encodeURIComponent(automationId)}&chip=FAILED&why=1`,
  newFromTemplate: (key: string) => `/automations/new?template=${encodeURIComponent(key)}`,
  newFromScratch: "/automations/new",
};
