"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AiMagicIcon, FlashIcon, GridViewIcon } from "@hugeicons/core-free-icons";
import { useTranslations } from "next-intl";

import { Button } from "@/components/desact/button";
import { Checkbox } from "@/components/desact/checkbox";
import { AutomationStatusBadge } from "@/components/modules/automations/shared";
import { ChoiceMenu } from "@/components/desact/choice-menu";
import { Icon } from "@/components/desact/icon";
import { Skeleton } from "@/components/desact/skeleton";
import { EmptyState, NoResults } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { FilterChip } from "@/components/ui/FilterChip";
import { ListToolbar } from "@/components/ui/ListToolbar";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { MovingList } from "@/components/ui/ListMotion";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import { showSuccess } from "@/lib/errors/errorToast";
import { isFallbackErrorMessage } from "@/lib/errors/errorMessages";
import {
  changeAutomationOwnerAction,
  deleteAutomationAction,
  duplicateAutomationAction,
  takeOverAutomationAction,
} from "@/components/modules/automations/actions/automationActions";
import {
  useArchivedAutomationsCount,
  useAutomationMutation,
  useAutomations,
  useInvalidateAutomations,
} from "@/components/modules/automations/hooks";
import { useArchiveWithUndo, useUnarchiveWithUndo } from "@/components/modules/archive";
import { useArchivedView } from "@/components/utils/useViewInAddress";
import { AiPromptField } from "@/components/modules/automations/shared";
import { useAssistant } from "@/components/modules/assistant";
import type { AutomationSummary } from "@/models/automations";
import { AutomationCard, type CardAction } from "./AutomationCard";
import { AgentCard } from "./AgentCard";
import type { LocalAgent } from "@/components/modules/assistant";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider";
import { ChangeOwnerDialog } from "./dialogs/ChangeOwnerDialog";
import {
  agentMatchesStatus,
  automationsHref,
  EMPTY_FILTERS,
  filterAutomations,
  inScope,
  isFiltered,
  KIND_CHIPS,
  STATUS_FILTERS,
  type ListScope,
  type ListFilters,
  type StatusFilter,
} from "./listModel";

type ConfirmKind = "duplicate" | "delete" | "changeOwner" | "makeMeOwner";
type Confirm = { kind: ConfirmKind; automation: AutomationSummary } | null;

/** The sentence a dialog shows when an action is refused: the backend's own when it says something, else `fallback`. */
const refusal = (error: unknown, fallback: string): string => {
  const message = error instanceof Error ? error.message : "";
  return message && !isFallbackErrorMessage(message) ? message : fallback;
};

/** What the reader turned off a moment ago, before the server has. */
const asHeld = (automations: AutomationSummary[], held: ReadonlySet<string>): AutomationSummary[] =>
  held.size === 0 ? automations : automations.map((each) => (held.has(each.id) ? { ...each, status: "PAUSED", pause: null } : each));

/**
 * The Automations tab: the toolbar, the grid of cards, every state, and the dialogs and toasts of the card's actions.
 * Opening an automation, editing it and turning it on happen in the editor; this list only routes there.
 */
export const AutomationsListContainer: React.FC<{
  canManage: boolean;
  /** Opens New automation; `templates` — "Pick a template" — opens it at the templates. */
  onOpenNew: (templates: boolean) => void;
  /** Mine: what the reader owns, and their agents; Company: every flow. */
  scope?: ListScope;
  /** The reader's agents, shown on Mine. */
  agents?: LocalAgent[];
  /** Mine is empty but the company has some: the short empty state that points at them, not the first-run page. */
  companyHasSome?: boolean;
}> = ({ canManage, onOpenNew, scope = "company", agents = [], companyHasSome = false }) => {
  const t = useTranslations("automationsList");
  const tShared = useTranslations("automations");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const { ask } = useAssistant();

  const [filters, setFilters] = React.useState<ListFilters>(EMPTY_FILTERS);
  const [showArchived, setShowArchived] = useArchivedView();
  const [firstId, setFirstId] = React.useState<string | null>(null);
  const [confirm, setConfirm] = React.useState<Confirm>(null);
  const [confirmError, setConfirmError] = React.useState<string | null>(null);
  const [turnOnNow, setTurnOnNow] = React.useState(false);
  const [prompt, setPrompt] = React.useState("");

  const query = useAutomations(showArchived);
  const companyArchived = useArchivedAutomationsCount();
  // Mine counts only the reader's own archive, so it needs the archived cards themselves.
  const archivedList = useAutomations(true, scope === "mine");

  const duplicate = useAutomationMutation(duplicateAutomationAction);
  const archive = useArchiveWithUndo("AUTOMATION_ARCHIVE", useInvalidateAutomations());
  const remove = useAutomationMutation(deleteAutomationAction);
  const invalidate = useInvalidateAutomations();
  const unarchive = useUnarchiveWithUndo({ kind: "AUTOMATION_UNARCHIVE", invalidate });
  const { back } = unarchive;
  // Turned off and still held on the server: drawn as done at once, and as the server has it when that ends.
  const [heldOff, setHeldOff] = React.useState<ReadonlySet<string>>(new Set());
  const turnOff = async (automation: AutomationSummary) => {
    const release = () =>
      setHeldOff((now) => {
        const next = new Set(now);
        next.delete(automation.id);
        return next;
      });
    const held = await holdWithUndo({
      kind: "AUTOMATION_TURN_OFF",
      targetId: automation.id,
      message: t("toast.turnedOff"),
      invalidate,
      onUndone: release,
      onSettled: release,
    });
    if (held) setHeldOff((now) => new Set(now).add(automation.id));
  };
  const changeOwner = useAutomationMutation(changeAutomationOwnerAction);
  const takeOver = useAutomationMutation(takeOverAutomationAction);

  const { user: viewer } = useCurrentUser();
  // Undefined until it is known, and after a read that failed: only a zero says the archive is empty. Mine also waits
  // for whose list it is.
  const inArchive =
    scope !== "mine" ? companyArchived.data : viewer && archivedList.data ? inScope(archivedList.data, scope, viewer.id).length : undefined;
  const archivedCount = inArchive === undefined ? undefined : inArchive - back.size;
  const automations = React.useMemo(
    () => inScope(asHeld(query.data ?? [], heldOff), scope, viewer?.id).filter((each) => !(showArchived && back.has(each.id))),
    [query.data, heldOff, scope, viewer?.id, showArchived, back],
  );
  const shown = React.useMemo(() => filterAutomations(automations, filters, firstId), [automations, filters, firstId]);
  const listedAgents = React.useMemo(() => (scope === "mine" && !showArchived ? agents : []), [scope, showArchived, agents]);
  const shownAgents = React.useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    return listedAgents.filter(
      (agent) =>
        filters.kind !== "FLOW" &&
        agentMatchesStatus(agent.status, filters.status) &&
        (!q || [agent.name, agent.watches, agent.tellsWhen].some((text) => text.toLowerCase().includes(q))),
    );
  }, [listedAgents, filters]);

  const open = (kind: ConfirmKind, automation: AutomationSummary) => {
    setConfirmError(null);
    setTurnOnNow(false);
    setConfirm({ kind, automation });
  };
  const close = () => {
    setConfirm(null);
    setConfirmError(null);
  };

  const onAction = (action: CardAction, automation: AutomationSummary) => {
    switch (action) {
      case "edit":
        return router.push(automationsHref.edit(automation.id));
      case "turnOn":
        return router.push(automationsHref.turnOn(automation.id));
      case "runHistory":
        return router.push(automationsHref.activity(automation.id));
      case "seeWhy":
        return router.push(automationsHref.seeWhy(automation.id, automation.lastRun?.runId));
      case "fixStep":
        return router.push(automationsHref.fixStep(automation.id, automation.pause?.stepId ?? null));
      case "turnOff":
        // Held: turning it off cancels its waiting runs, which turning it on again would not bring back.
        return void turnOff(automation);
      case "unarchive":
        return void unarchive.start(automation);
      case "archive":
        return void archive(automation);
      case "duplicate":
      case "delete":
      case "changeOwner":
        return open(action, automation);
      case "makeMeOwner":
        return open("makeMeOwner", automation);
    }
  };

  const confirmDuplicate = async (automation: AutomationSummary) => {
    try {
      const copy = await duplicate.mutateAsync(automation.id);
      setFirstId(copy.id);
      close();
      showSuccess(t("toast.duplicated"));
    } catch (error) {
      setConfirmError(refusal(error, t("duplicate.error")));
    }
  };

  const confirmDelete = async (automation: AutomationSummary) => {
    try {
      await remove.mutateAsync(automation.id);
      close();
      showSuccess(t("toast.deleted", { name: automation.name }));
    } catch (error) {
      setConfirmError(refusal(error, t("delete.error")));
    }
  };

  const confirmTakeOver = async (automation: AutomationSummary) => {
    try {
      await takeOver.mutateAsync({ id: automation.id, turnOnNow: turnOnNow && automation.status !== "DRAFT" });
      close();
      showSuccess(t("toast.youOwn"));
    } catch (error) {
      setConfirmError(refusal(error, tShared("reason.UNKNOWN")));
    }
  };

  // ── states ────────────────────────────────────────────────────────────────────────────────

  if (query.isLoading) return <ListSkeleton />;

  if (query.error) {
    return (
      <ErrorState
        error={query.error}
        title={t("error.title")}
        message={t("error.description")}
        onRetry={() => void query.refetch()}
      />
    );
  }

  const empty = (
      <EmptyState
        scene="automations"
        title={t(archivedCount ? "empty.allArchivedTitle" : "empty.title")}
        description={archivedCount ? tCommon("emptyState.allArchived") : canManage ? t("empty.description") : ""}
        // Centred in the page under the tabs; the height is the viewport less the header, the tabs and the page's
        // padding, since the page itself has no height to fill.
        className="min-h-[calc(100cqh-13rem)] py-0"
        action={
          canManage ? (
            <div className="flex w-full max-w-[672px] flex-col items-center gap-4">
              <AiPromptField
                value={prompt}
                onChange={setPrompt}
                onSubmit={(value) => ask(value)}
                variant="page"
                className="text-left"
              />
              <div className="flex flex-wrap justify-center gap-2">
                {/* Pill buttons, here only. */}
                <Button type="button" variant="secondary" size="sm" className="rounded-pill" onClick={() => onOpenNew(true)}>
                  <Icon icon={GridViewIcon} size="sm" />
                  {t("empty.pickTemplate")}
                </Button>
                <Button glyph="add"
                  type="button"
                  variant="secondary"
                  size="sm"
                  className="rounded-pill"
                  onClick={() => router.push(automationsHref.newFromScratch)}
                >
                  {t("empty.fromScratch")}
                </Button>
              </div>
            </div>
          ) : null
        }
      />
  );

  const nothingHere = !showArchived && automations.length === 0 && listedAgents.length === 0;

  // Mine is empty while the company has some: no search row, a short invitation, the way to the company's. With
  // something of the reader's archived, or an archive not read yet, the toolbar stays, so the archive can still be reached.
  const mineEmpty = scope === "mine" && companyHasSome && canManage && (
    <EmptyState
      scene="automations"
      title={t("mineEmpty.title")}
      description={t("mineEmpty.description")}
      action={
        <Button glyph="add" type="button" onClick={() => onOpenNew(false)}>
          {t("mineEmpty.create")}
        </Button>
      }
    />
  );
  if (nothingHere && mineEmpty && archivedCount === 0) return mineEmpty;

  // Nothing at all: no toolbar, because there is nothing to search. With something archived, or an archive not read
  // yet, the toolbar stays, so the archive can still be reached.
  if (nothingHere && archivedCount === 0) return empty;

  const searchOnly = filters.q.trim() !== "" && filters.kind === "ALL" && filters.status === "ALL";

  return (
    <div className="flex flex-col gap-5">
      <ListToolbar
        search={{ searchIn: "agentsAndFlows", value: filters.q, onChange: (q) => setFilters((current) => ({ ...current, q })), size: "md" }}
        filter={
          showArchived ? undefined : (
            <div className="flex items-center gap-2">
              {KIND_CHIPS.map((kind) => (
                <FilterChip
                  key={kind}
                  noCheck
                  selected={filters.kind === kind}
                  onClick={() => setFilters((current) => ({ ...current, kind }))}
                >
                  {kind === "AGENT" && <Icon icon={AiMagicIcon} size="sm" className="size-3.5" />}
                  {kind === "FLOW" && <Icon icon={FlashIcon} size="sm" className="size-3.5" />}
                  {t(`toolbar.kinds.${kind}`)}
                </FilterChip>
              ))}
              <StatusMenu value={filters.status} onChange={(status) => setFilters((current) => ({ ...current, status }))} />
            </div>
          )
        }
        archived={{
          count: archivedCount,
          countFailed: scope === "mine" ? archivedList.isError : companyArchived.isError,
          showing: showArchived,
          onChange: (next) => {
            setShowArchived(next);
            setFilters(EMPTY_FILTERS);
          },
        }}
      />

      {shown.length === 0 && shownAgents.length === 0 ? (
        !showArchived && automations.length === 0 && listedAgents.length === 0 && !isFiltered(filters) ? (
          ((!archivedCount && mineEmpty) || empty)
        ) : showArchived && !isFiltered(filters) ? (
          <EmptyState
            scene="archive"
            title={t("emptyArchive.title")}
            description={t("emptyArchive.description")}
            className="min-h-[calc(100cqh-16rem)] py-0"
          />
        ) : (
          <div className="flex min-h-[calc(100cqh-16rem)] items-center justify-center rounded-card border border-divider bg-card shadow-card">
            {/* A search names what it looked for. */}
            <NoResults
              variant="page"
              scene={searchOnly ? "no-results-s" : "no-match-s"}
              title={searchOnly ? tCommon("emptyState.nothingCalled", { query: filters.q.trim() }) : t("noResults.title", { kind: filters.kind })}
              hint={searchOnly ? undefined : tCommon("emptyState.tryFewerFilters")}
              action={
                searchOnly ? undefined : (
                  <Button type="button" variant="secondary" onClick={() => setFilters(EMPTY_FILTERS)}>
                    {tCommon("emptyState.clearAll")}
                  </Button>
                )
              }
            />
          </div>
        )
      ) : (
        // Up to three across, never a card under 280: the room decides, so the panel beside the page takes a column away.
        <MovingList view={JSON.stringify([filters, showArchived, scope])} className="grid grid-cols-[repeat(auto-fill,minmax(max(280px,calc((100%-2rem)/3)),1fr))] gap-4">
          {shownAgents.map((agent) => (
            <li key={agent.id}>
              <AgentCard agent={agent} />
            </li>
          ))}
          {shown.map((automation) => (
            <li key={automation.id} data-row={automation.id}>
              <AutomationCard automation={automation} canManage={canManage} showOwner={scope === "company"} onAction={onAction} />
            </li>
          ))}
        </MovingList>
      )}

      <ConfirmActionModal
        isOpen={confirm?.kind === "duplicate"}
        title={t("duplicate.title", { name: confirm?.automation.name ?? "" })}
        description={t("duplicate.description")}
        confirmLabel={t("duplicate.confirm")}
        busyLabel={t("duplicate.busy")}
        isLoading={duplicate.isPending}
        errorMessage={confirmError}
        onConfirmAction={() => (confirm ? confirmDuplicate(confirm.automation) : undefined)}
        onCancelAction={close}
      />

      <ConfirmActionModal
        isOpen={confirm?.kind === "delete"}
        destructive
        title={t("delete.title", { name: confirm?.automation.name ?? "" })}
        description={t("delete.description")}
        confirmLabel={t("delete.confirm", { kind: "FLOW" })}
        busyLabel={t("delete.busy")}
        isLoading={remove.isPending}
        errorMessage={confirmError}
        onConfirmAction={() => (confirm ? confirmDelete(confirm.automation) : undefined)}
        onCancelAction={close}
      />

      <ConfirmActionModal
        isOpen={confirm?.kind === "makeMeOwner"}
        title={t("makeMeOwner.title", { name: confirm?.automation.name ?? "" })}
        description={confirm?.automation.status === "DRAFT" && confirm.automation.ownerGone ? (
          <p>{t("card.draftOwnerGone", { owner: confirm.automation.owner?.name ?? t("card.someone") })}</p>
        ) : confirm?.automation.pause?.reason === "OWNER_LEFT" || confirm?.automation.pause?.reason === "OWNER_BLOCKED" || confirm?.automation.pause?.reason === "OWNER_LACKS_RIGHT" ? (
          <p>
            {t(`makeMeOwner.${confirm.automation.pause.reason}`, {
              owner: confirm.automation.owner?.name ?? t("card.someone"),
            })}
          </p>
        ) : null}
        confirmLabel={t("makeMeOwner.confirm")}
        busyLabel={t("makeMeOwner.busy")}
        isLoading={takeOver.isPending}
        errorMessage={confirmError}
        onConfirmAction={() => (confirm ? confirmTakeOver(confirm.automation) : undefined)}
        onCancelAction={close}
      >
        <p>{t("makeMeOwner.fromYou")}</p>
        {/* A draft has never been on: it is finished in the editor first. */}
        {confirm?.automation.status !== "DRAFT" && (
          <label className="flex items-center gap-2 text-body text-primary">
            <Checkbox checked={turnOnNow} onCheckedChange={(checked) => setTurnOnNow(checked === true)} />
            {t("makeMeOwner.turnOnNow")}
          </label>
        )}
      </ConfirmActionModal>

      <ChangeOwnerDialog
        automation={confirm?.kind === "changeOwner" ? confirm.automation : null}
        busy={changeOwner.isPending}
        error={confirmError}
        onCancel={close}
        onConfirm={(owner) => {
          if (!confirm) return;
          changeOwner.mutate(
            { id: confirm.automation.id, userId: owner.id },
            {
              onSuccess: () => {
                close();
                showSuccess(t("toast.ownerChanged", { name: owner.name }));
              },
              onError: (error) => setConfirmError(refusal(error, tShared("reason.UNKNOWN"))),
            },
          );
        }}
      />
    </div>
  );
};

/** Status beside the kind chips: one status at a time, the chip naming it while it filters. */
const StatusMenu: React.FC<{ value: StatusFilter; onChange: (status: StatusFilter) => void }> = ({ value, onChange }) => {
  const t = useTranslations("automationsList");
  const drawn = (status: StatusFilter) => (status === "ALL" ? t("toolbar.anyStatus") : <AutomationStatusBadge status={status === "STOPPED" ? "PAUSED" : status} stopped={status === "STOPPED"} size="sm" />);
  return (
    <ChoiceMenu
      label={t("toolbar.status")}
      options={STATUS_FILTERS.map((status) => ({ value: status, label: drawn(status) }))}
      value={value}
      onChange={onChange}
      className="w-auto min-w-48"
      trigger={
        <FilterChip withArrow selected={value !== "ALL"}>
          {value === "ALL" ? t("toolbar.status") : drawn(value)}
        </FilterChip>
      }
    />
  );
};

/** The toolbar's shapes, then six cards in the grid's shape. */
const ListSkeleton: React.FC = () => (
  <div className="flex flex-col gap-5" aria-busy="true">
    <div className="flex items-center gap-3">
      <Skeleton className="h-8 w-60 rounded-control" />
      {[0, 1, 2, 3].map((i) => (
        <Skeleton key={i} className="h-8 w-16 rounded-pill" />
      ))}
      <Skeleton className="h-8 w-28 rounded-pill" />
    </div>
    <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <li key={i} className="flex h-[212px] flex-col gap-3 rounded-card border border-divider bg-card p-4">
          <Skeleton className="h-6 w-16 rounded-pill" />
          <div className="flex items-center gap-3">
            <Skeleton className="size-9 rounded-control" />
            <Skeleton className="h-5 w-2/3" />
          </div>
          <Skeleton className="h-4 w-1/2" />
          <div className="mt-auto flex items-center justify-between border-t border-divider pt-3">
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="size-6 rounded-pill" />
          </div>
        </li>
      ))}
    </ul>
  </div>
);

