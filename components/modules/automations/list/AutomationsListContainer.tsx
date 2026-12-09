"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { AiMagicIcon, GridViewIcon } from "@hugeicons/core-free-icons";
import { useTranslations } from "next-intl";

import { Button } from "@/components/desact/button";
import { Checkbox } from "@/components/desact/checkbox";
import { Icon } from "@/components/desact/icon";
import { ChoiceMenu } from "@/components/desact/choice-menu";
import { Skeleton } from "@/components/desact/skeleton";
import { EmptyState, NoResults } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { FilterChip } from "@/components/ui/FilterChip";
import { ListToolbar } from "@/components/ui/ListToolbar";
import { showUndoToast } from "@/lib/feedback/undoToast";
import { showError, showSuccess } from "@/lib/errors/errorToast";
import { isFallbackErrorMessage } from "@/lib/errors/errorMessages";
import {
  changeAutomationOwnerAction,
  deleteAutomationAction,
  duplicateAutomationAction,
  archiveAutomationAction,
  takeOverAutomationAction,
  turnOffAutomationAction,
  turnOnAutomationAction,
  unarchiveAutomationAction,
} from "@/components/modules/automations/actions/automationActions";
import {
  useArchivedAutomationsCount,
  useAutomationMutation,
  useAutomations,
} from "@/components/modules/automations/hooks";
import { AiPromptField } from "@/components/modules/automations/shared";
import { useAssistant } from "@/components/modules/assistant";
import type { AutomationSummary } from "@/models/automations";
import { AutomationCard, type CardAction } from "./AutomationCard";
import { AgentCard } from "./AgentCard";
import type { LocalAgent } from "@/components/modules/assistant";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider";
import { ChangeOwnerDialog } from "./dialogs/ChangeOwnerDialog";
import { ListConfirmDialog } from "./dialogs/ListConfirmDialog";
import {
  automationsHref,
  EMPTY_FILTERS,
  filterAutomations,
  inScope,
  isFiltered,
  KIND_CHIPS,
  STATUS_CHIPS,
  type ListScope,
  type StatusChip,
  triggerKeysOf,
  type ListFilters,
  type TriggerKey,
} from "./listModel";

type ConfirmKind = "duplicate" | "archive" | "delete" | "changeOwner" | "makeMeOwner";
type Confirm = { kind: ConfirmKind; automation: AutomationSummary } | null;

/** The sentence a dialog shows when an action is refused: the backend's own when it says something, else `fallback`. */
const refusal = (error: unknown, fallback: string): string => {
  const message = error instanceof Error ? error.message : "";
  return message && !isFallbackErrorMessage(message) ? message : fallback;
};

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
}> = ({ canManage, onOpenNew, scope = "company", agents = [] }) => {
  const t = useTranslations("automationsList");
  const tShared = useTranslations("automations");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const { ask } = useAssistant();

  const [filters, setFilters] = React.useState<ListFilters>(EMPTY_FILTERS);
  const [showArchived, setShowArchived] = React.useState(false);
  const [firstId, setFirstId] = React.useState<string | null>(null);
  const [confirm, setConfirm] = React.useState<Confirm>(null);
  const [confirmError, setConfirmError] = React.useState<string | null>(null);
  const [turnOnNow, setTurnOnNow] = React.useState(false);
  const [prompt, setPrompt] = React.useState("");

  const query = useAutomations(showArchived);
  const archivedCount = useArchivedAutomationsCount();

  const duplicate = useAutomationMutation(duplicateAutomationAction);
  const archive = useAutomationMutation(archiveAutomationAction);
  const unarchive = useAutomationMutation(unarchiveAutomationAction);
  const remove = useAutomationMutation(deleteAutomationAction);
  const turnOff = useAutomationMutation(turnOffAutomationAction);
  const turnOn = useAutomationMutation(turnOnAutomationAction);
  const changeOwner = useAutomationMutation(changeAutomationOwnerAction);
  const takeOver = useAutomationMutation(takeOverAutomationAction);

  const { user: viewer } = useCurrentUser();
  const automations = React.useMemo(() => inScope(query.data ?? [], scope, viewer?.id), [query.data, scope, viewer?.id]);
  const shown = React.useMemo(() => filterAutomations(automations, filters, firstId), [automations, filters, firstId]);
  const listedAgents = React.useMemo(() => (scope === "mine" && !showArchived ? agents : []), [scope, showArchived, agents]);
  const shownAgents = React.useMemo(() => {
    const q = filters.q.trim().toLowerCase();
    return listedAgents.filter(
      (agent) =>
        filters.kind !== "FLOW" &&
        filters.startsWhen === null &&
        (filters.chip === "ALL" || (filters.chip === "ACTIVE" ? agent.status === "on" : filters.chip === "PAUSED" && agent.status === "paused")) &&
        (!q || [agent.name, agent.watches, agent.tellsWhen].some((text) => text.toLowerCase().includes(q))),
    );
  }, [listedAgents, filters]);
  const triggerKeys = React.useMemo(() => triggerKeysOf(automations), [automations]);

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
        return turnOff.mutate(automation.id, {
          onSuccess: () =>
            showUndoToast({
              message: t("toast.turnedOff"),
              onUndo: () => turnOn.mutateAsync({ id: automation.id, request: { backfill: "NONE", confirmVolume: true } }),
            }),
          onError: (error) => showError(error),
        });
      case "unarchive":
        return unarchive.mutate(automation.id, {
          onSuccess: () => showSuccess(t("toast.unarchived")),
          onError: (error) => showError(error),
        });
      case "duplicate":
      case "archive":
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

  const confirmArchive = async (automation: AutomationSummary) => {
    try {
      await archive.mutateAsync(automation.id);
      close();
      showUndoToast({ message: t("toast.archived"), onUndo: () => unarchive.mutateAsync(automation.id) });
    } catch (error) {
      setConfirmError(refusal(error, t("archive.error")));
    }
  };

  const confirmDelete = async (automation: AutomationSummary) => {
    try {
      await remove.mutateAsync(automation.id);
      close();
      showSuccess(t("toast.deleted"));
    } catch (error) {
      setConfirmError(refusal(error, t("delete.error")));
    }
  };

  const confirmTakeOver = async (automation: AutomationSummary) => {
    try {
      await takeOver.mutateAsync({ id: automation.id, turnOnNow });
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
        title={t("empty.title")}
        description={canManage ? t("empty.description") : ""}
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

  // Nothing at all: no toolbar, because there is nothing to search. With something archived the toolbar stays, so the
  // archive can still be reached.
  if (!showArchived && automations.length === 0 && listedAgents.length === 0 && !(archivedCount.data ?? 0)) return empty;

  const searchOnly = filters.q.trim() !== "" && filters.kind === "ALL" && filters.chip === "ALL" && filters.startsWhen === null;

  return (
    <div className="flex flex-col gap-5">
      <ListToolbar
        search={{ value: filters.q, onChange: (q) => setFilters((current) => ({ ...current, q })) }}
        filter={
          <div className="flex items-center gap-2">
            {!showArchived &&
              KIND_CHIPS.map((kind) => (
                <FilterChip
                  key={kind}
                  noCheck={kind === "ALL"}
                  selected={filters.kind === kind}
                  onClick={() => setFilters((current) => ({ ...current, kind }))}
                >
                  {kind === "AGENT" && <Icon icon={AiMagicIcon} size="sm" className="size-3.5 text-accent" />}
                  {t(`toolbar.kinds.${kind}`)}
                </FilterChip>
              ))}
            {!showArchived && (
              <StatusFilter value={filters.chip} onChange={(chip) => setFilters((current) => ({ ...current, chip }))} />
            )}
            <StartsWhenFilter
              keys={triggerKeys}
              value={filters.startsWhen}
              onChange={(startsWhen) => setFilters((current) => ({ ...current, startsWhen }))}
            />
          </div>
        }
        archived={{
          count: archivedCount.data ?? 0,
          showing: showArchived,
          onChange: (next) => {
            setShowArchived(next);
            setFilters((current) => ({ ...current, chip: "ALL" }));
          },
        }}
      />

      {shown.length === 0 && shownAgents.length === 0 ? (
        !showArchived && automations.length === 0 && listedAgents.length === 0 && !isFiltered(filters) ? (
          empty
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
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(max(280px,calc((100%-2rem)/3)),1fr))] gap-4">
          {shownAgents.map((agent) => (
            <li key={agent.id}>
              <AgentCard agent={agent} />
            </li>
          ))}
          {shown.map((automation) => (
            <li key={automation.id}>
              <AutomationCard automation={automation} canManage={canManage} onAction={onAction} />
            </li>
          ))}
        </ul>
      )}

      <ListConfirmDialog
        open={confirm?.kind === "duplicate"}
        title={t("duplicate.title", { name: confirm?.automation.name ?? "" })}
        confirmLabel={t("duplicate.confirm")}
        busyLabel={t("duplicate.busy")}
        busy={duplicate.isPending}
        error={confirmError}
        onConfirm={() => confirm && void confirmDuplicate(confirm.automation)}
        onCancel={close}
      >
        <p>{t("duplicate.description")}</p>
      </ListConfirmDialog>

      <ListConfirmDialog
        open={confirm?.kind === "archive"}
        tone="archive"
        title={t("archive.title", { name: confirm?.automation.name ?? "" })}
        confirmLabel={t("archive.confirm")}
        busyLabel={t("archive.busy")}
        busy={archive.isPending}
        error={confirmError}
        onConfirm={() => confirm && void confirmArchive(confirm.automation)}
        onCancel={close}
      >
        <p>{t("archive.stops", { waiting: confirm?.automation.waiting ?? 0 })}</p>
        <p>{t("archive.history")}</p>
      </ListConfirmDialog>

      <ListConfirmDialog
        open={confirm?.kind === "delete"}
        tone="destructive"
        title={t("delete.title", { name: confirm?.automation.name ?? "" })}
        confirmLabel={t("delete.confirm")}
        busyLabel={t("delete.busy")}
        busy={remove.isPending}
        error={confirmError}
        onConfirm={() => confirm && void confirmDelete(confirm.automation)}
        onCancel={close}
      >
        <p>{t("delete.description")}</p>
      </ListConfirmDialog>

      <ListConfirmDialog
        open={confirm?.kind === "makeMeOwner"}
        title={t("makeMeOwner.title", { name: confirm?.automation.name ?? "" })}
        confirmLabel={t("makeMeOwner.confirm")}
        busyLabel={t("makeMeOwner.busy")}
        busy={takeOver.isPending}
        error={confirmError}
        onConfirm={() => confirm && void confirmTakeOver(confirm.automation)}
        onCancel={close}
        extra={
          <label className="flex items-center gap-2 text-body text-primary">
            <Checkbox checked={turnOnNow} onCheckedChange={(checked) => setTurnOnNow(checked === true)} />
            {t("makeMeOwner.turnOnNow")}
          </label>
        }
      >
        {confirm?.automation.pause?.reason === "OWNER_LEFT" || confirm?.automation.pause?.reason === "OWNER_LACKS_RIGHT" ? (
          <p>
            {t(`makeMeOwner.${confirm.automation.pause.reason}`, {
              owner: confirm.automation.owner?.name ?? t("card.someone"),
            })}
          </p>
        ) : null}
        <p>{t("makeMeOwner.fromYou")}</p>
      </ListConfirmDialog>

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

/** "Starts when": a menu of the triggers the listed automations start from, single choice. */
const StartsWhenFilter: React.FC<{
  keys: TriggerKey[];
  value: TriggerKey | null;
  onChange: (value: TriggerKey | null) => void;
}> = ({ keys, value, onChange }) => {
  const t = useTranslations("automationsList");
  const tShared = useTranslations("automations");
  return (
    <ChoiceMenu
      label={t("toolbar.startsWhen")}
      options={[
        { value: null, label: t("toolbar.startsWhenAny") },
        ...keys.map((key) => ({ value: key as TriggerKey | null, label: tShared(`trigger.${key}`) })),
      ]}
      value={value}
      onChange={onChange}
      className="w-auto min-w-[210px]"
      trigger={
        <FilterChip withArrow selected={value !== null}>
          {value ? t("toolbar.startsWhenPicked", { trigger: tShared(`trigger.${value}`) }) : t("toolbar.startsWhen")}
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

/** Status: a menu, single choice, beside the kind chips. */
const StatusFilter: React.FC<{ value: StatusChip; onChange: (value: StatusChip) => void }> = ({ value, onChange }) => {
  const t = useTranslations("automationsList");
  return (
    <ChoiceMenu
      label={t("toolbar.status")}
      options={STATUS_CHIPS.map((chip) => ({ value: chip, label: chip === "ALL" ? t("toolbar.statusAny") : t(`toolbar.chips.${chip}`) }))}
      value={value}
      onChange={onChange}
      className="w-auto min-w-[180px]"
      trigger={
        <FilterChip withArrow selected={value !== "ALL"}>
          {value === "ALL" ? t("toolbar.status") : t("toolbar.statusPicked", { status: t(`toolbar.chips.${value}`) })}
        </FilterChip>
      }
    />
  );
};
