"use client";

import { firstWordOf } from "@/models/user/personName";
import { PersonName } from "@/components/ui/PersonName";
import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { PencilEdit02Icon, SquareLock02Icon, ViewOffSlashIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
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
import { Textarea } from "@/components/desact/textarea";
import { Skeleton } from "@/components/desact/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/desact/tabs";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import SettingsPageHeader from "@/components/layout/SettingsPageHeader/SettingsPageHeader";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { FormError } from "@/components/feedback/FormError";
import { FieldError } from "@/components/desact/field-error";
import { RequiredLabel } from "@/components/ui/RequiredLabel";
import { ConfirmCancelModal, submitFormIn, useConfirmDiscard } from "@/components/ui/ConfirmCancelModal";
import { RowAction, RowActionDestructive, RowActionsMenu } from "@/components/ui/RowActionsMenu";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { ActionStatus } from "@/components/models/ActionStatus";
import { showActionError, showSuccess } from "@/lib/errors/errorToast";
import { useDateFormatter } from "@/lib/date";
import {
  calibrateRatingAction,
  closeCalibrationAction,
  setPotentialAction,
} from "@/components/modules/reviews/actions/reviewCycleActions";
import { useCalibration, useInvalidateReviews } from "@/components/modules/reviews/hooks";
import { CalibrationStatusBadge, PacketStatusBadge } from "@/components/modules/reviews/shared/ReviewBadges";
import {
  lockedText,
  REVIEW_POTENTIAL_KEYS,
  REVIEW_POTENTIALS,
  type CalibrationRow,
  type CalibrationSession,
  type ReviewPotential,
} from "@/models/reviews";
import { NineBoxView } from "./NineBoxView";

const NONE = "NONE";

/**
 * One calibration session: the table, where a final rating changes with a reason and a
 * potential is set, and the 9-box over the same people. A person whose review is shared is read-only; a closed
 * session is read-only throughout.
 */
export function CalibrationContainer({ sessionId }: { sessionId: string }) {
  const t = useTranslations("reviews");
  const formatDisplayDate = useDateFormatter();
  const session = useCalibration(sessionId);
  const invalidate = useInvalidateReviews();
  const [adjusting, setAdjusting] = useState<CalibrationRow | null>(null);
  const [closing, setClosing] = useState(false);

  if (session.error) return <div className="max-w-6xl"><ErrorState error={session.error} /></div>;
  if (!session.data) {
    return (
      <div className="max-w-6xl space-y-4" aria-busy="true">
        <Skeleton className="h-10 w-80" />
        <Skeleton className="h-64 w-full rounded-popover" />
      </div>
    );
  }
  const s = session.data;

  const setPotential = async (row: CalibrationRow, potential: ReviewPotential | null) => {
    const res = await setPotentialAction({ id: s.id, participantId: row.participantId, potential });
    if (res.status !== ActionStatus.SUCCESS) {
      showActionError(res);
      return;
    }
    await invalidate();
  };

  return (
    <div className="flex w-full max-w-6xl flex-col gap-6 pb-16">
      <div className="flex flex-wrap items-center gap-3">
        <SettingsPageHeader title={s.name} backHref={`/reviews/cycles/${s.cycleId}`} backLabel={s.cycleName} className="min-w-0 flex-1" />
        <CalibrationStatusBadge status={s.status} />
        {s.canEdit && (
          <RowActionsMenu label={t("calibration.sessionActions")}>
            <RowActionDestructive icon={<Icon icon={SquareLock02Icon} size="sm" />} onClick={() => setClosing(true)}>
              {t("calibration.closeSession")}
            </RowActionDestructive>
          </RowActionsMenu>
        )}
      </div>
      <p className="-mt-4 text-body text-tertiary">
        {t("calibration.intro", {
          cycle: s.cycleName,
          count: s.rows.length + s.hidden,
          hasClosed: s.closedAt ? "yes" : "no",
          closed: s.closedAt ? formatDisplayDate(s.closedAt, { style: "medium" }) : "",
        })}
      </p>
      {s.hidden > 0 && (
        <p className="flex items-center gap-2 text-body text-tertiary">
          <Icon icon={ViewOffSlashIcon} size="sm" />
          {t("calibration.hidden", { count: s.hidden })}
        </p>
      )}

      <Tabs defaultValue="table" className="w-full">
        <TabsList>
          <TabsTrigger value="table">{t("calibration.tabs.table")}</TabsTrigger>
          <TabsTrigger value="nine-box">{t("calibration.tabs.nineBox")}</TabsTrigger>
        </TabsList>
        <TabsContent value="table" className="mt-4">
          <CalibrationTable session={s} onAdjust={setAdjusting} onPotential={(r, p) => void setPotential(r, p)} />
        </TabsContent>
        <TabsContent value="nine-box" className="mt-4">
          <NineBoxView rows={s.rows} scale={s.scale} canEdit={s.canEdit}
            onPotentialAction={(r, p) => void setPotential(r, p)} />
        </TabsContent>
      </Tabs>

      <AdjustRatingDialog session={s} row={adjusting} onCloseAction={() => setAdjusting(null)}
        onDoneAction={async () => { setAdjusting(null); await invalidate(); }} />

      <ConfirmActionModal
        isOpen={closing}
        title={t("calibration.closeSession")}
        description={t("calibration.closeBody")}
        confirmLabel={t("calibration.closeSession")}
        destructive
        onCancelAction={() => setClosing(false)}
        onRunAction={async () => {
          const res = await closeCalibrationAction(s.id);
          if (res.status !== ActionStatus.SUCCESS) return res.errorMessage ?? t("error.generic");
          setClosing(false);
          showSuccess(t("calibration.closed"));
          await invalidate();
          return null;
        }}
      />
    </div>
  );
}

function CalibrationTable({ session: s, onAdjust, onPotential }: {
  session: CalibrationSession;
  onAdjust: (row: CalibrationRow) => void;
  onPotential: (row: CalibrationRow, potential: ReviewPotential | null) => void;
}) {
  const t = useTranslations("reviews");
  const label = (rating: number | null) => {
    if (rating == null) return "—";
    const point = s.scale.find((p) => p.value === rating);
    return point ? `${rating} · ${point.label}` : String(rating);
  };
  if (s.rows.length === 0) {
    return (
      <EmptyState compact scene="reviews-and-one-on-ones" title={t("calibration.empty.title")}
        description={t("calibration.empty.description")} />
    );
  }
  return (
    <div className="overflow-x-auto rounded-popover border border-divider bg-card">
      <table className="w-full text-body">
        <thead className="text-left text-hint text-tertiary">
          <tr className="border-b border-divider">
            <th className="px-4 py-2 font-medium">{t("calibration.col.person")}</th>
            <th className="px-4 py-2 font-medium">{t("calibration.col.department")}</th>
            <th className="px-4 py-2 font-medium">{t("calibration.col.manager")}</th>
            <th className="px-4 py-2 font-medium">{t("calibration.col.status")}</th>
            <th className="px-4 py-2 font-medium">{t("calibration.col.managerRating")}</th>
            <th className="px-4 py-2 font-medium">{t("calibration.col.finalRating")}</th>
            <th className="px-4 py-2 font-medium">{t("calibration.col.potential")}</th>
            <th className="px-4 py-2" />
          </tr>
        </thead>
        <tbody>
          {s.rows.map((r) => {
            const editable = s.canEdit && r.editable;
            return (
              <tr key={r.participantId} className="border-b border-divider align-top last:border-0" data-test="calibration-row">
                <td className="px-4 py-2 font-semibold text-primary"><PersonName id={r.subject.userId} name={r.subject.name} /></td>
                <td className="px-4 py-2">{r.department ?? "—"}</td>
                <td className="px-4 py-2">{r.manager ? <PersonName id={r.manager.userId} name={r.manager.name} /> : "—"}</td>
                <td className="px-4 py-2"><PacketStatusBadge status={r.status} /></td>
                <td className="px-4 py-2">{r.managerReviewIn ? label(r.managerRating) : t("calibration.notInYet")}</td>
                <td className="px-4 py-2">
                  <div className="text-primary">{label(r.finalRating)}</div>
                  {r.calibrated && (
                    <div className="max-w-xs text-hint text-tertiary">
                      {t("packet.calibrated", {
                        hasFrom: "no",
                        from: "",
                        hasBy: r.calibratedBy ? "yes" : "no",
                        by: r.calibratedBy?.name ?? "",
                        hasAt: "no",
                        at: "",
                        hasReason: r.calibrationReason ? "yes" : "no",
                        reason: r.calibrationReason ?? "",
                      })}
                    </div>
                  )}
                  {!editable && lockedText(t, r) && (
                    <div className="max-w-xs text-hint text-tertiary" data-test="locked-hint">
                      {lockedText(t, r)}
                    </div>
                  )}
                </td>
                <td className="px-4 py-2">
                  {editable ? (
                    <SearchableSelect
                      aria-label={t("calibration.potentialOf", { name: r.subject.name })}
                      options={[
                        ...REVIEW_POTENTIALS.map((p) => ({ value: p, label: t(REVIEW_POTENTIAL_KEYS[p]) })),
                        { value: NONE, label: t("calibration.noPotential"), special: true },
                      ]}
                      value={r.potential ?? NONE}
                      onChange={(v) => v && v !== (r.potential ?? NONE) && onPotential(r, v === NONE ? null : (v as ReviewPotential))}
                      findLabel={t("calibration.findPotential")}
                      clearable={false}
                      className="h-8 w-40"
                    />
                  ) : (r.potential ? t(REVIEW_POTENTIAL_KEYS[r.potential]) : "—")}
                </td>
                <td className="px-4 py-2 text-right">
                  {editable && r.managerReviewIn && (
                    <RowActionsMenu label={t("run.person.actions")}>
                      <RowAction icon={<Icon icon={PencilEdit02Icon} size="sm" className="text-tertiary" />} onClick={() => onAdjust(r)}>
                        {t("calibration.changeRating")}
                      </RowAction>
                    </RowActionsMenu>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/** A new final rating, with the reason that is required for it. */
function AdjustRatingDialog({ session, row, onCloseAction, onDoneAction }: {
  session: CalibrationSession;
  row: CalibrationRow | null;
  onCloseAction: () => void;
  onDoneAction: () => void;
}) {
  const t = useTranslations("reviews");
  const tCommon = useTranslations("common");
  const [rating, setRating] = useState<string>("");
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [tried, setTried] = useState(false);
  useEffect(() => {
    if (row) {
      setRating(row.finalRating != null ? String(row.finalRating) : "");
      setReason("");
      setError(null);
      setTried(false);
    }
  }, [row]);
  const changes = row === null ? 0 : [
    rating !== (row.finalRating != null ? String(row.finalRating) : ""),
    reason.trim() !== "",
  ].filter(Boolean).length;
  const leaveFormRef = useRef<HTMLDivElement>(null);
  const discard = useConfirmDiscard({ dirty: changes > 0, changes, busy, onClose: onCloseAction, onSave: () => submitFormIn(leaveFormRef) });
  if (!row) return null;
  const changed = rating !== "" && Number(rating) !== row.finalRating;

  const save = async () => {
    setTried(true);
    if (!changed || !reason.trim()) return;
    setBusy(true);
    setError(null);
    try {
      const res = await calibrateRatingAction({ id: session.id, participantId: row.participantId, rating: Number(rating), reason: reason.trim() });
      if (res.status !== ActionStatus.SUCCESS) {
        setError(res.errorMessage ?? t("error.generic"));
        return;
      }
      showSuccess(t("calibration.adjust.done"));
      onDoneAction();
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
    <Dialog open onOpenChange={(v) => { if (!v) discard.requestClose(); }}>
      <DialogContent
        ref={leaveFormRef}
        className="sm:max-w-md"
        // The first field is a dropdown: focused by the window itself, it would open over the form.
        onOpenAutoFocus={(event) => {
          event.preventDefault();
          (event.currentTarget as HTMLElement).focus();
        }}
      >
        <form onSubmit={(e) => { e.preventDefault(); void save(); }}>
          <DialogHeader>
            <DialogTitle>{t("calibration.changeRating")}</DialogTitle>
            <DialogDescription>
              {t("calibration.adjust.description", {
                name: row.subject.name,
                hasRating: row.managerRating != null ? "yes" : "no",
                rating: row.managerRating ?? "",
              })}
            </DialogDescription>
          </DialogHeader>
          <div className="mt-4 space-y-4">
            <div className="space-y-1.5">
              <RequiredLabel htmlFor="calibration-rating" required>{t("calibration.col.finalRating")}</RequiredLabel>
              <SearchableSelect
                id="calibration-rating"
                options={session.scale.map((p) => ({ value: String(p.value), label: `${p.value} · ${p.label}` }))}
                value={rating || null}
                onChange={(v) => v && setRating(v)}
                placeholder={t("calibration.adjust.selectRating")}
                findLabel={t("calibration.adjust.findRating")}
                clearable={false}
              />
              <FieldError>
                {tried && !changed
                  ? rating === "" ? tCommon("validation.required") : t("calibration.adjust.sameRating")
                  : null}
              </FieldError>
            </div>
            <div className="space-y-1.5">
              <RequiredLabel htmlFor="calibration-reason" required>{t("write.declineDialog.reason")}</RequiredLabel>
              <Textarea id="calibration-reason" value={reason} maxLength={2000} rows={3}
                onChange={(e) => setReason(e.target.value)} placeholder={t("calibration.adjust.reasonPlaceholder")} />
              <FieldError>{tried && !reason.trim() ? tCommon("validation.required") : null}</FieldError>
              <p className="text-hint text-tertiary">
                {t("calibration.adjust.reasonHint", { name: firstWordOf(row.subject.name) })}
              </p>
            </div>
          </div>
          <FormError message={error} />
          <DialogFooter className="mt-4">
            <DialogCancel onClick={discard.requestClose} disabled={busy}>{tCommon("actions.cancel")}</DialogCancel>
            <Button type="submit" disabled={busy} loading={busy} loadingLabel={tCommon("actions.saving")}>
              {tCommon("actions.save")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
    <ConfirmCancelModal {...discard.confirmProps} />
    </>
  );
}
