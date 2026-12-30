"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { FormError } from "@/components/feedback/FormError";
import { FieldError } from "@/components/desact/field-error";
import { Alert02Icon, ArrowLeft02Icon, RepeatIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import type { QueryKey } from "@tanstack/react-query";
import { useQueryClient } from "@tanstack/react-query";
import {
  Dialog,
  DialogCancel,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/desact/dialog";
import { Button } from "@/components/desact/button";
import {
  PeoplePicker,
  officeColumn,
  legalEntityColumn,
  departmentColumn,
  teamColumn,
  rolesColumn,
  type PeopleColumn,
} from "@/components/audience/PeoplePicker";
import { useUserFields } from "@/components/modules/organization/hooks/useUserFields/useUserFields";
import { useApplyAssignment, useAssignmentPreview } from "@/components/audience/assignment/hooks/useAssignment";
import { useInvalidateAssignments } from "@/components/audience/assignment/hooks/useInvalidateAssignments";
import { messageForError } from "@/lib/errors/errorMessages";
import type { FilterDTO } from "@/models/user/fields";
import type { Segment, UserRefDTO } from "@/models/segment/Segment";
import { DatePicker } from "@/components/ui/DatePicker";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { countSkips, describeSkips, skipCountLines } from "@/components/audience/assignment/assignmentSkips";
import { assignableTypeOf } from "@/components/audience/assignment/assignableTypes";
import type { AssignmentRequest, AssignmentSkippedUser, AssignmentSkipReason } from "@/api/modules/assignments/dto/AssignmentDTO";
import { useCreateLiveRule, useLiveRulePreview } from "@/components/modules/automations/hooks";
import type { LiveAssignmentCreated } from "@/models/automations";

const MANUAL_CAP = 300;

/** The kinds of target people are assigned to here; each has its own phrasing in `audience.assign.*`. */
export type AssignTargetKind =
  | "policy"
  | "team"
  | "department"
  | "position"
  | "role"
  | "legalEntity"
  | "office";

type ResultSummary = { total: number; created: number; skipped: number; failed: number };
type ResultLike = {
  summary: ResultSummary;
  failed?: { userId: string; email: string; errorDetail?: string | null }[];
  skipped?: AssignmentSkippedUser[];
};

/** What the preview step shows, whichever path produced it. */
type PreviewSummary = {
  willAssign: number;
  skipped: number;
  skippedByReason: Partial<Record<AssignmentSkipReason, number>>;
  /** Live rules only: people another live rule already places here. */
  conflicts: number;
};

export type AssignmentRequestExtras = Pick<AssignmentRequest, "firstPeriodGrant" | "switchPolicy">;

export type AssignPeopleModalProps = {
  isOpen: boolean;
  onCloseAction: () => void;
  basePath: string;
  assignableId: string;
  assignableName?: string;
  /** What people are added to — chooses the wording, which in an inflected language also chooses the case. */
  kind: AssignTargetKind;
  semantics: "add" | "replace";
  temporal?: boolean;
  invalidateKeys?: QueryKey[];
  /**
   * A warning about the people picked by hand, shown before Add (e.g. a leave policy whose approval chain
   * resolves to nobody). Not called for "everyone who matches": the preview counts the skips there.
   */
  renderSelectionWarning?: (userIds: string[], effectiveFrom: string) => React.ReactNode;
  /** What the target's own page asks beside the people and the dates; sent with the picked people. */
  requestExtras?: AssignmentRequestExtras;
  /**
   * Called on Add for picked people. True when the target's page has a question of its own first: it then adds them
   * itself through `add`, which rejects when that fails.
   */
  beforeAdding?: (userIds: string[], effectiveFrom: string, add: (extras: AssignmentRequestExtras) => Promise<void>) => Promise<boolean>;
  /**
   * People who already hold the target — the fallback for a reader who may not filter by the domain's sensitive
   * field (e.g. `sys:policy`); they stay in the list, greyed and unpickable.
   */
  currentHolderIds?: string[];
};

/**
 * `column` is what the picker shows about the person's current assignment; `excludeField` keeps
 * people who already have this one out of the list.
 * Jobs carry no `column`: the resolver's extras have no `job`. A duplicate the filter misses is skipped by the engine.
 */
const DOMAIN_CONFIG: Record<string, { column?: PeopleColumn; excludeField: string }> = {
  "/jobs": { excludeField: "sys:job" },
  "/offices": { column: officeColumn, excludeField: "sys:office" },
  "/legal-entities": { column: legalEntityColumn, excludeField: "sys:legal_entity" },
  "/roles": { column: rolesColumn, excludeField: "sys:role" },
  "/teams": { column: teamColumn, excludeField: "sys:team" },
  "/departments": { column: departmentColumn, excludeField: "sys:department" },
  "/time-off/policies": { excludeField: "sys:policy" },
};

/**
 * Assign people to one target: pick, then preview ("N will be assigned, M skipped, and why"), then Apply.
 * - **Picked people**: a one-off hand assignment through the module's `/apply`, which no rule takes away.
 * - **Everyone who matches**: creates a live rule (`/assignments/live-rules`) — now and anyone who matches later.
 */
export const AssignPeopleModal: React.FC<AssignPeopleModalProps> = ({
  isOpen,
  onCloseAction,
  basePath,
  assignableId,
  assignableName,
  kind,
  semantics,
  temporal = false,
  invalidateKeys = [],
  renderSelectionWarning,
  requestExtras,
  beforeAdding,
  currentHolderIds,
}) => {
  const t = useTranslations("access");
  const tCommon = useTranslations("common");
  const { data: fields, isLoading: fieldsLoading } = useUserFields();
  const queryClient = useQueryClient();
  const refreshAssigned = useInvalidateAssignments();

  const [filters, setFilters] = React.useState<FilterDTO[]>([]);
  const [includeInactive, setIncludeInactive] = React.useState(false);
  const [mode, setMode] = React.useState<"manual" | "all">("manual");
  const [manual, setManual] = React.useState<Set<string>>(new Set());
  const [excluded, setExcluded] = React.useState<Set<string>>(new Set());
  const [total, setTotal] = React.useState(0);
  const [effectiveFrom, setEffectiveFrom] = React.useState("");
  const [effectiveTo, setEffectiveTo] = React.useState("");
  const [step, setStep] = React.useState<"pick" | "preview">("pick");
  const [previewSummary, setPreviewSummary] = React.useState<PreviewSummary | null>(null);
  const [liveResult, setLiveResult] = React.useState<LiveAssignmentCreated | null>(null);
  const [tried, setTried] = React.useState(false);
  const [applyTried, setApplyTried] = React.useState(false);
  const [asking, setAsking] = React.useState(false);
  const [askError, setAskError] = React.useState<Error | null>(null);

  const assignableType = assignableTypeOf(basePath);
  const domain = DOMAIN_CONFIG[basePath];
  // No column for a domain without its own: `undefined` would fall back to the picker's roles column.
  const pickerColumns = domain?.column ? [domain.column] : [];
  // "Not already assigned to this one" — which must keep people who are assigned to nothing at all,
  // hence includeEmpty. The picker only: see `liveSegment` for why the rule must not carry it.
  // A sensitive field filters only for a reader who sees it company-wide; the server refuses it otherwise.
  const excludeFieldDto = domain ? fields?.find((f) => f.id === domain.excludeField) : undefined;
  const canExcludeByField =
    !!domain && (domain.excludeField !== "sys:policy" || (excludeFieldDto?.viewScopes ?? []).includes("COMPANY"));
  const exclusionFilters: FilterDTO[] = domain && canExcludeByField
    ? [{ field: domain.excludeField, op: "neq", value: assignableId, includeEmpty: true }]
    : [];

  const holders = React.useMemo(() => new Set(currentHolderIds ?? []), [currentHolderIds]);
  const unavailableReason = React.useCallback(
    (user: UserRefDTO) => (holders.has(user.id) ? t("audience.assign.alreadyAssigned") : null),
    [holders, t],
  );

  const previewManual = useAssignmentPreview(basePath, assignableId);
  const applyManual = useApplyAssignment(basePath, assignableId, invalidateKeys);
  const previewLive = useLiveRulePreview();
  const countLive = useLiveRulePreview();
  const countLiveRule = countLive.mutateAsync;
  const [ruleCount, setRuleCount] = React.useState<number | null>(null);
  const createLive = useCreateLiveRule();

  const reset = React.useCallback(() => {
    setFilters([]);
    setIncludeInactive(false);
    setRuleCount(null);
    setMode("manual");
    setManual(new Set());
    setExcluded(new Set());
    setTotal(0);
    setEffectiveFrom("");
    setEffectiveTo("");
    setStep("pick");
    setPreviewSummary(null);
    setLiveResult(null);
    setTried(false);
    setApplyTried(false);
    setAskError(null);
    previewManual.reset();
    applyManual.reset();
    previewLive.reset();
    createLive.reset();
  }, [previewManual, applyManual, previewLive, createLive]);

  React.useEffect(() => {
    if (isOpen) reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  const isSelected = React.useCallback(
    (u: UserRefDTO) => (mode === "all" ? !excluded.has(u.id) : manual.has(u.id)),
    [mode, excluded, manual],
  );

  const onToggle = React.useCallback(
    (u: UserRefDTO) => {
      const flip = (s: Set<string>) => {
        const next = new Set(s);
        if (next.has(u.id)) next.delete(u.id);
        else next.add(u.id);
        return next;
      };
      if (mode === "all") setExcluded(flip);
      else setManual(flip);
    },
    [mode],
  );

  const onToggleAllMatching = React.useCallback((checked: boolean) => {
    if (checked) {
      setMode("all");
      setExcluded(new Set());
    } else {
      setMode("manual");
      setManual(new Set());
    }
  }, []);

  const onMetaChange = React.useCallback((meta: { total: number }) => setTotal(meta.total), []);

  const live = mode === "all";
  const matching = live ? Math.max(total - excluded.size, 0) : manual.size;
  // The live rule's own count, so the button and the review agree; the picker's total leaves out people
  // the rule still matches.
  const willAffect = live ? (ruleCount ?? matching) : manual.size;
  const overCap = !live && manual.size > MANUAL_CAP;
  // A live rule assigns each person from the day they start matching, so it takes no dates.
  const needsDate = temporal && !live && !effectiveFrom;

  /*
   * The rule's segment is the reader's filters only. A "does not have it" filter would make everyone it
   * assigns stop matching at once and be taken back; existing holders are skipped as duplicates instead.
   */
  const liveSegment = (): Segment => ({
    filters,
    excludeUserIds: [...excluded],
    includeInactive,
    drafts: includeInactive ? "INCLUDE" : "EXCLUDE",
  });
  const countKey = mode === "all" && step === "pick"
    ? JSON.stringify({ filters, excluded: [...excluded], includeInactive })
    : null;
  React.useEffect(() => {
    setRuleCount(null);
    if (!countKey || !assignableType) return;
    let current = true;
    const timer = setTimeout(() => {
      countLiveRule({ assignableType, assignableId, segment: liveSegment() })
        .then((preview) => { if (current) setRuleCount(preview.willAssign); })
        // The picker's number stands; the review step reports a real failure.
        .catch(() => undefined);
    }, 300);
    return () => { current = false; clearTimeout(timer); };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- countKey is the segment
  }, [countKey, assignableType, assignableId, countLiveRule]);

  const manualRequest = () => ({
    targetType: "USER" as const,
    targetPayload: { userIds: [...manual] },
    effectiveFrom: temporal ? effectiveFrom || null : null,
    effectiveTo: temporal ? effectiveTo || null : null,
    ...requestExtras,
  });
  const liveRequest = () => ({
    assignableType: assignableType as NonNullable<typeof assignableType>,
    assignableId,
    segment: liveSegment(),
  });

  const handlePreview = async () => {
    setTried(true);
    if (matching === 0 || overCap || needsDate) return;
    try {
      if (live) {
        if (!assignableType) return;
        const p = await previewLive.mutateAsync(liveRequest());
        const skipped = Object.values(p.skippedByReason).reduce((n, x) => n + (x ?? 0), 0);
        setPreviewSummary({ willAssign: p.willAssign, skipped, skippedByReason: p.skippedByReason, conflicts: p.conflicts.length });
      } else {
        const p = await previewManual.mutateAsync(manualRequest());
        const byReason = p.skippedByReason ?? countSkips(p.toSkip);
        setPreviewSummary({ willAssign: p.summary.created, skipped: p.summary.skipped, skippedByReason: byReason, conflicts: 0 });
      }
      setApplyTried(false);
      setStep("preview");
    } catch {
      // The error is on the mutation, and the form shows it.
    }
  };

  const handleApply = async () => {
    setApplyTried(true);
    if (!live && (previewSummary?.willAssign ?? 0) === 0) return;
    try {
      if (live) {
        const created = await createLive.mutateAsync(liveRequest());
        setLiveResult(created);
        await Promise.all([
          refreshAssigned(basePath),
          ...invalidateKeys.map((queryKey) => queryClient.invalidateQueries({ queryKey })),
        ]);
      } else {
        const request = manualRequest();
        if (beforeAdding) {
          setAskError(null);
          setAsking(true);
          try {
            const taken = await beforeAdding([...manual], effectiveFrom, async (extras) => {
              await applyManual.mutateAsync({ ...request, ...extras });
            });
            if (taken) return;
          } catch (failure) {
            setAskError(failure as Error);
            return;
          } finally {
            setAsking(false);
          }
        }
        await applyManual.mutateAsync(request);
      }
    } catch {
      // Shown in the dialog that asked.
    }
  };

  const busy = asking || previewManual.isPending || previewLive.isPending || applyManual.isPending || createLive.isPending;
  // Only the refusal of what is on screen now: the other mode's and the other step's say nothing about it.
  const { error: refused } = step === "preview" ? (live ? createLive : applyManual) : live ? previewLive : previewManual;
  const error = refused ?? (step === "preview" && !live ? askError : null);
  const errorMessage = error ? messageForError(error) : undefined;
  const back = () => {
    applyManual.reset();
    createLive.reset();
    setAskError(null);
    setStep("pick");
  };

  // The modal stays open on a result: who was added, who was passed over and why must be seen.
  const manualResult: ResultLike | null = applyManual.isSuccess ? applyManual.data : null;
  const done = Boolean(manualResult || liveResult);

  const closeGuarded = () => {
    if (!busy) onCloseAction();
  };

  const description =
    semantics === "add"
      ? t("audience.assign.descriptionAdd", { kind })
      : t("audience.assign.descriptionReplace", { kind });

  return (
    <Dialog open={isOpen} onOpenChange={(open) => { if (!open) closeGuarded(); }}>
      <DialogContent className="sm:max-w-3xl max-h-[88vh] overflow-hidden flex flex-col">
        <DialogHeader>
          <DialogTitle>{assignableName
            ? t("audience.assign.title", { name: assignableName })
            : t("audience.assign.titleKind", { kind })}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-y-auto">
          {liveResult ? (
            <LiveResultView result={liveResult} kind={kind} />
          ) : manualResult ? (
            <ResultView result={manualResult} kind={kind} />
          ) : step === "preview" && previewSummary ? (
            <PreviewView
              summary={previewSummary}
              live={live}
              kind={kind}
              errorMessage={errorMessage}
              nobodyError={applyTried && !live && previewSummary.willAssign === 0 ? t("audience.assign.preview.nobodyToAssign") : null}
            />
          ) : (
            <div className="space-y-3">
              {temporal && !live && (
                <div className="flex flex-wrap gap-4 rounded-control border border-divider px-4 py-3">
                  <label className="flex flex-col gap-1 text-body">
                    <span className="text-tertiary">{t("audience.assign.effectiveFromRequired")}</span>
                    <DatePicker clearable={false} value={effectiveFrom} onChange={setEffectiveFrom} ariaLabel={t("audience.assign.effectiveFrom")} className="w-44" />
                    <FieldError>{tried && needsDate ? tCommon("validation.required") : null}</FieldError>
                  </label>
                  <label className="flex flex-col gap-1 text-body">
                    <span className="text-tertiary">{t("audience.assign.effectiveTo")}</span>
                    <DatePicker value={effectiveTo} onChange={setEffectiveTo} ariaLabel={t("audience.assign.effectiveTo")} className="w-44" />
                  </label>
                </div>
              )}

              {live && <LiveRuleNote temporal={temporal} />}

              <PeoplePicker
                fields={fields}
                isLoadingFields={fieldsLoading}
                filters={filters}
                onFiltersChange={setFilters}
                columns={pickerColumns}
                extraFilters={exclusionFilters}
                isSelected={isSelected}
                onToggle={onToggle}
                allMatchingSelected={live}
                onToggleAllMatching={onToggleAllMatching}
                onMetaChange={onMetaChange}
                includeInactive={includeInactive}
                onIncludeInactiveChange={setIncludeInactive}
                unavailableReason={currentHolderIds && !canExcludeByField ? unavailableReason : undefined}
              />
              <FieldError>{tried && matching === 0 ? t("audience.assign.pickSomeone") : null}</FieldError>

              {/*
                The engine skips a leaver (`!user.isActive()`) unconditionally; somebody who has not started
                is not a leaver, and assigning them ahead of day one is the point.
              */}
              {includeInactive && (
                <p className="flex items-start gap-2 rounded-control bg-subtle px-4 py-3 text-body text-primary">
                  <Icon icon={Alert02Icon} size="sm" className="mt-0.5 flex-none" />
                  {t("audience.assign.inactiveNote")}
                </p>
              )}

              {!live && manual.size > 0 && !overCap && renderSelectionWarning
                ? renderSelectionWarning([...manual], effectiveFrom)
                : null}

              {overCap && (
                <p className="flex items-start gap-2 rounded-control bg-status-pending-bg px-4 py-3 text-body text-status-pending-text">
                  <Icon icon={Alert02Icon} size="sm" className="mt-0.5 flex-none" />
                  {t("audience.assign.overCap", { count: manual.size, cap: MANUAL_CAP })}
                </p>
              )}

              <FormError message={errorMessage} />
            </div>
          )}
        </div>

        <DialogFooter>
          {done ? (
            <Button type="button" onClick={onCloseAction}>{tCommon("actions.done")}</Button>
          ) : step === "preview" ? (
            <>
              <Button type="button" variant="secondary" className="gap-1.5" onClick={back} disabled={busy}>
                <Icon icon={ArrowLeft02Icon} size="sm" />
                {tCommon("actions.back")}
              </Button>
              <Button type="button" onClick={handleApply} disabled={busy}>
                {busy
                  ? t("audience.assign.applying")
                  : live
                    ? t("audience.assign.createLiveRule")
                    : t("audience.assign.addPeople", { count: previewSummary?.willAssign ?? 0 })}
              </Button>
            </>
          ) : (
            <>
              <DialogCancel onClick={onCloseAction} disabled={busy}>
                {tCommon("actions.cancel")}
              </DialogCancel>
              <Button type="button" onClick={handlePreview} disabled={busy || (live && !assignableType)}>
                {busy ? t("audience.assign.checking") : t("audience.assign.reviewPeople", { count: willAffect })}
              </Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

/** Said plainly, where the reader chooses it: a filter here is a promise about the future too. */
const LiveRuleNote: React.FC<{ temporal: boolean }> = ({ temporal }) => {
  const t = useTranslations("access");
  return (
  <div className="flex items-start gap-3 rounded-control bg-status-info-bg px-4 py-3 text-body text-status-info-text" data-test="live-rule-note">
    <Icon icon={RepeatIcon} size="sm" className="mt-0.5 flex-none" />
    <div>
      <p className="m-0 font-medium">{t("audience.assign.liveNote.title")}</p>
      <p className="m-0">
        {temporal ? t("audience.assign.liveNote.bodyTemporal") : t("audience.assign.liveNote.body")}
      </p>
    </div>
  </div>
  );
};

/** "N will be assigned, M skipped" — and why — before anything is written. */
const PreviewView: React.FC<{
  summary: PreviewSummary;
  live: boolean;
  kind: AssignTargetKind;
  errorMessage?: string;
  nobodyError: string | null;
}> = ({ summary, live, kind, errorMessage, nobodyError }) => {
  const t = useTranslations("access");
  const lines = skipCountLines(summary.skippedByReason, t);
  return (
    <div className="space-y-4 px-1 py-6" data-test="assignment-preview">
      <p className="m-0 text-body font-medium text-primary">
        {summary.skipped > 0
          ? t("audience.assign.preview.willAssignSkipped", { count: summary.willAssign, skipped: summary.skipped })
          : t("audience.assign.preview.willAssign", { count: summary.willAssign })}
      </p>
      <FieldError>{nobodyError}</FieldError>
      {lines.length > 0 && (
        <ul className="m-0 list-none space-y-1 rounded-control bg-subtle px-4 py-3 text-body text-primary">
          {lines.map((l) => <li key={l.reason}>{l.text}</li>)}
        </ul>
      )}
      {summary.conflicts > 0 && (
        <p className="m-0 rounded-control bg-status-pending-bg px-4 py-3 text-body text-status-pending-text">
          {t("audience.assign.preview.conflicts", { count: summary.conflicts, kind })}
        </p>
      )}
      {live ? (
        <p className="m-0 text-body text-tertiary">
          {t("audience.assign.preview.live")}
        </p>
      ) : (
        <p className="m-0 text-body text-tertiary">
          {t("audience.assign.preview.manual")}
        </p>
      )}
      <FormError message={errorMessage} />
    </div>
  );
};

const LiveResultView: React.FC<{ result: LiveAssignmentCreated; kind: AssignTargetKind }> = ({ result, kind }) => {
  const t = useTranslations("access");
  const lines = skipCountLines(result.skippedByReason, t);
  return (
    <div className="space-y-4 px-1 py-6">
      <div className="flex items-start gap-3">
        <Icon icon={Tick02Icon} className="mt-0.5 flex-none text-status-approved-icon" />
        <div>
          <p className="m-0 font-medium text-primary">
            {t("audience.assign.liveResult.created", { name: result.ruleName })}
          </p>
          <p className="m-0 mt-1 text-body text-tertiary">
            {result.willAssign > result.appliedNow
              ? t("audience.assign.liveResult.addedWithLater", {
                  count: result.appliedNow,
                  kind,
                  later: result.willAssign - result.appliedNow,
                })
              : t("audience.assign.liveResult.added", { count: result.appliedNow, kind })}
          </p>
        </div>
      </div>
      {lines.length > 0 && (
        <ul className="m-0 list-none space-y-1 rounded-control bg-subtle px-4 py-3 text-body text-primary">
          {lines.map((l) => <li key={l.reason}>{l.text}</li>)}
        </ul>
      )}
      <PermissionGate resource="SETTINGS.AUTOMATIONS" action="VIEW">
        <Link href={`/automations/${result.ruleId}`} className="text-body">
          {t("audience.assign.liveResult.openRule")}
        </Link>
      </PermissionGate>
    </div>
  );
};

/**
 * What the apply did. A skip ("already there", "archived") is not a failure and is not shown like one;
 * a `failed` row is the only line anybody has to act on.
 */
const ResultView: React.FC<{ result: ResultLike; kind: AssignTargetKind }> = ({ result, kind }) => {
  const t = useTranslations("access");
  const { total, created, skipped, failed } = result.summary;
  const skippedDetail = result.skipped ? describeSkips(result.skipped, t) : null;

  return (
    <div className="space-y-4 px-1 py-6">
      <div className="flex items-start gap-3">
        {failed > 0 ? (
          <Icon icon={Alert02Icon} className="mt-0.5 flex-none text-status-pending-icon" />
        ) : (
          <Icon icon={Tick02Icon} className="mt-0.5 flex-none text-status-approved-icon" />
        )}
        <div>
          <p className="font-medium text-primary">
            {t("audience.assign.result.added", { created, total, kind })}
          </p>
          {created === 0 && (
            <p className="mt-1 text-body text-tertiary">{t("audience.assign.result.nothingChanged")}</p>
          )}
        </div>
      </div>

      {skipped > 0 && (
        <div className="rounded-control bg-subtle px-4 py-3 text-body text-primary">
          {skippedDetail ?? t("audience.assign.result.skipped", { count: skipped })}
        </div>
      )}

      {failed > 0 && (
        <div className="space-y-2 rounded-control bg-status-declined-bg px-4 py-3 text-body text-status-declined-text">
          <p className="font-medium">
            {t("audience.assign.result.failed", { count: failed })}
          </p>
          <ul className="space-y-1">
            {(result.failed ?? []).map((f) => (
              <li key={f.userId}>
                {f.email}
                {f.errorDetail ? ` — ${f.errorDetail}` : ""}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
