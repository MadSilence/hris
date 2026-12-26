"use client";

import * as React from "react";
import { useState } from "react";
import { useTranslations } from "next-intl";
import {
  Add01Icon,
  ArrowDown01Icon,
  ArrowRight01Icon,
  ArrowUp01Icon,
  Calendar03Icon,
  Clock01Icon,
  Logout03Icon,
  UserAdd01Icon,
} from "@hugeicons/core-free-icons";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { ErrorState } from "@/components/feedback/ErrorState";
import { ActionStatus } from "@/components/models/ActionStatus";
import { showSuccess } from "@/lib/errors/errorToast";
import { messageForError } from "@/lib/errors/errorMessages";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { SectionCard } from "@/components/modules/organization/modules/profile/components/PersonalInfoContainer/components/SectionCard";
import { cancelRehireAction, setInactiveAction } from "@/components/modules/organization/modules/profile/actions/userLifecycleActions/userLifecycleActions";
import {
  useCurrentEmployment,
  useInvalidateEmployment,
  useRehireCancelPreview,
  useUserEmployments,
} from "@/components/modules/organization/modules/profile/hooks/useUserEmployments";
import type { Employment } from "@/models/user/Employment";
import type { User } from "@/models/user/User";
import { EmploymentWindow, type EmploymentWindowMode } from "./EmploymentWindow";
import { EndEmploymentWindow, type EndValues } from "./EndEmploymentWindow";
import { EndBlock } from "./EndBlock";
import { EarlierWindow } from "./EarlierWindow";
import { PositionHistoryWindow } from "./PositionHistoryWindow";
import { employmentTitleOf, useEmploymentWords } from "./employmentWords";

/** What the person's employment is now, for the card and the header alike. */
export const employmentStateOf = (user: User, ended: boolean | null | undefined) => {
  const seesTermination = Boolean(user.fieldAccess?.["sys:termination_date"]) || Boolean(user.terminationDate);
  const isEnded = Boolean(ended ?? user.employmentEnded);
  return {
    ended: isEnded,
    /** A last day is set and has not passed: the end block. */
    ending: seesTermination && Boolean(user.terminationDate) && !isEnded,
  };
};

/**
 * Profile › Personal info › Employment: the current employment's fields, with what is planned after it, how it ends,
 * and the earlier ones one click away. Its two actions — a new employment, the end of this one — are in Edit, for
 * whoever may make them.
 */
export const EmploymentSection = React.forwardRef<
  HTMLElement,
  {
    user: User;
    firstName: string;
    title: string;
    icon: IconSvgElement;
    sectionId: string;
    isEditing: boolean;
    /** The section's fields, as the tab draws them. */
    rows: React.ReactNode;
    /** In Edit: the ending as typed, and its setter. Outside Edit the block reads the record. */
    endDraft: EndValues | null;
    endRecord: EndValues;
    onEndDraftChange: (values: EndValues) => void;
    endLastDayError?: string | null;
    onStartEditing: () => void;
    /** One of the card's own windows saved: an open Edit has to take the new record as its baseline. */
    onWindowSaved: () => void;
  }
>(({ user, firstName, title, icon, sectionId, isEditing, rows, endDraft, endRecord, onEndDraftChange, endLastDayError, onStartEditing, onWindowSaved }, ref) => {
  const t = useTranslations("organization");
  const words = useEmploymentWords();
  const { userId: currentUserId } = useCurrentUser();
  const current = useCurrentEmployment(user.id);
  const invalidateEmployment = useInvalidateEmployment();

  const [showEarlier, setShowEarlier] = useState(false);
  const earlierCount = current.data?.earlier ?? 0;
  const earlier = useUserEmployments(user.id, showEarlier && earlierCount > 0);
  const [openEarlier, setOpenEarlier] = useState<Employment | null>(null);
  const [windowMode, setWindowMode] = useState<EmploymentWindowMode | null>(null);
  const [isEnding, setIsEnding] = useState(false);
  const [isShowingHistory, setIsShowingHistory] = useState(false);
  const [isSettingInactive, setIsSettingInactive] = useState(false);
  /** Inactive is an archive: asked first, as from the header's menu. */
  const [isAskingInactive, setIsAskingInactive] = useState(false);
  const [inactiveError, setInactiveError] = useState<string | null>(null);

  const [isCancelingRehire, setIsCancelingRehire] = useState(false);
  const rehireTakes = useRehireCancelPreview(user.id, isCancelingRehire);

  const isArchived = (user.status ?? "").toUpperCase() === "ARCHIVED";
  const mayManage = currentUserId !== user.id && (user.capabilities?.["PEOPLE.PROFILE"] ?? []).includes("MANAGE");
  const { ended, ending } = employmentStateOf(user, current.data?.ended);
  const planned = current.data?.planned ?? null;
  const since = current.data?.startedOn ?? user.hireDate ?? null;
  const lastDay = user.terminationDate?.slice(0, 10) ?? null;

  const hasHistory = current.data?.positionChanged === true;
  const headerRight = since || hasHistory ? (
    <span className="flex shrink-0 items-center gap-4 text-body text-secondary">
      {since && (
        <span>
          {(ended || ending) && lastDay ? words.span(since, lastDay) : t("profile.employment.since", { date: words.date(since) })}
        </span>
      )}
      {hasHistory && !isEditing && (
        <button
          type="button"
          onClick={() => setIsShowingHistory(true)}
          className="inline-flex items-center gap-1.5 font-medium text-accent-text hover:underline"
        >
          <Icon icon={Clock01Icon} size="sm"/>
          {t("profile.positionHistory.link")}
        </button>
      )}
    </span>
  ) : null;

  const setInactive = async () => {
    if (isSettingInactive) return;
    setIsSettingInactive(true);
    setInactiveError(null);
    try {
      const result = await setInactiveAction({ userId: user.id });
      if (result.status !== ActionStatus.SUCCESS) {
        setInactiveError(result.errorMessage ?? null);
        return;
      }
      setIsAskingInactive(false);
      showSuccess(t("profile.employment.toast.inactive", { name: firstName }));
      await invalidateEmployment(user.id);
    } finally {
      setIsSettingInactive(false);
    }
  };

  const plannedWhat = planned
    ? [planned.job?.name, planned.level?.name, planned.office?.name].filter(Boolean).join(" · ")
    : "";

  const actions = isEditing && mayManage && !ended && !isArchived;
  const footer = actions || earlierCount > 0 ? (
    <>
      <div className="flex items-center gap-5 border-t border-divider px-7 py-3.5">
        {actions && (
          <button
            type="button"
            onClick={() => setWindowMode("new")}
            className="inline-flex items-center gap-1.5 text-body font-medium text-accent-text hover:underline"
          >
            <Icon icon={Add01Icon} size="sm"/>
            {t("profile.employment.addNew")}
          </button>
        )}
        {actions && !ending && (
          <button
            type="button"
            onClick={() => setIsEnding(true)}
            className="inline-flex items-center gap-1.5 text-body font-medium text-secondary hover:text-primary"
          >
            <Icon icon={Logout03Icon} size="sm"/>
            {t("profile.employment.end")}
          </button>
        )}
        <span className="flex-1"/>
        {earlierCount > 0 && (
          <button
            type="button"
            aria-expanded={showEarlier}
            onClick={() => setShowEarlier((shown) => !shown)}
            className="inline-flex items-center gap-1.5 text-body font-medium text-secondary hover:text-primary"
          >
            {t("profile.employment.earlier", { count: earlierCount })}
            <Icon icon={showEarlier ? ArrowUp01Icon : ArrowDown01Icon} size="sm"/>
          </button>
        )}
      </div>
      {showEarlier && earlier.error && (
        <div className="border-t border-divider px-7 py-3">
          <ErrorState error={earlier.error} onRetry={() => void earlier.refetch()}/>
        </div>
      )}
      {showEarlier && (earlier.data ?? []).map((employment) => (
        <button
          key={employment.id}
          type="button"
          onClick={() => setOpenEarlier(employment)}
          className="flex w-full items-center gap-3 border-t border-divider px-7 py-3 text-left hover:bg-subtle"
        >
          <span className="min-w-0 flex-1">
            <b className="block text-body font-medium text-primary [overflow-wrap:anywhere]">{employmentTitleOf(employment)}</b>
            <span className="block text-body text-secondary">
              {words.line(words.span(employment.startedOn, employment.endedOn), words.endingShort(employment))}
            </span>
          </span>
          <Icon icon={ArrowRight01Icon} size="sm" className="shrink-0 text-tertiary"/>
        </button>
      ))}
    </>
  ) : null;

  return (
    <>
      <SectionCard ref={ref} sectionId={sectionId} title={title} icon={icon} action={headerRight} footer={footer}>
        {ended ? (
          <div className="flex flex-col items-center py-4 text-center">
            <b className="font-heading text-card-title font-semibold text-primary">{t("profile.employment.endedTitle")}</b>
            {lastDay && (
              <span className="mt-1 text-body text-secondary">
                {t("profile.employment.endedLine", { name: firstName, date: words.date(lastDay) })}
              </span>
            )}
            {mayManage && (
              <div className="mt-4.5 flex gap-2">
                {!isArchived && (
                  <Button type="button" variant="secondary" onClick={() => setIsAskingInactive(true)}>
                    {t("profile.employment.setInactive")}
                  </Button>
                )}
                <Button type="button" onClick={() => setWindowMode("rehire")}>
                  <Icon icon={UserAdd01Icon} size="sm"/>
                  {t("profile.employment.rehire")}
                </Button>
              </div>
            )}
          </div>
        ) : (
          <>
            {current.data?.rehireAhead && since && (
              <div className="mt-1.5 mb-3 flex items-center gap-3 rounded-record-strip border border-divider px-4 py-3 text-body text-primary">
                <Icon icon={UserAdd01Icon} className="size-[18px] shrink-0 text-secondary"/>
                <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                  {t("profile.employment.rehireStarts", { name: firstName, date: words.date(since) })}
                </span>
                {mayManage && (
                  <button
                    type="button"
                    onClick={() => setIsCancelingRehire(true)}
                    className="shrink-0 font-medium text-accent-text hover:underline"
                  >
                    {t("profile.employment.cancelRehire")}
                  </button>
                )}
              </div>
            )}
            {planned && (
              <div className="mt-1.5 mb-3 flex items-center gap-3 rounded-record-strip border border-divider px-4 py-3 text-body text-primary">
                <Icon icon={Calendar03Icon} className="size-[18px] shrink-0 text-secondary"/>
                <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                  {plannedWhat ? t.rich("profile.employment.plannedSummary", {
                    date: words.date(planned.startDate),
                    what: plannedWhat,
                    b: (chunks) => <b className="font-medium">{chunks}</b>,
                  }) : <b className="font-medium">{t("profile.employment.from", { date: words.date(planned.startDate) })}</b>}
                </span>
                {mayManage && (
                  <button
                    type="button"
                    onClick={() => setWindowMode("planned")}
                    className="shrink-0 font-medium text-accent-text hover:underline"
                  >
                    {t("profile.employment.open")}
                  </button>
                )}
              </div>
            )}
            {ending && (
              <div className="mt-1.5 mb-3">
                <EndBlock
                  user={user}
                  firstName={firstName}
                  values={isEditing && mayManage && endDraft ? endDraft : endRecord}
                  editing={isEditing && mayManage && endDraft !== null}
                  mayChange={mayManage}
                  onChange={onEndDraftChange}
                  onAdd={onStartEditing}
                  onRemoved={onWindowSaved}
                  lastDayError={endLastDayError}
                />
              </div>
            )}
            {rows}
          </>
        )}
      </SectionCard>

      {windowMode && (
        <EmploymentWindow
          open
          mode={windowMode}
          user={user}
          firstName={firstName}
          planned={planned}
          onCloseAction={() => setWindowMode(null)}
          onSavedAction={onWindowSaved}
        />
      )}
      {isEnding && (
        <EndEmploymentWindow
          open
          user={user}
          firstName={firstName}
          onCloseAction={() => setIsEnding(false)}
          onSavedAction={onWindowSaved}
        />
      )}
      <ConfirmActionModal
        isOpen={isCancelingRehire}
        title={t("profile.employment.cancelRehireTitle", { name: firstName })}
        description={t("profile.employment.cancelRehireLine", { name: firstName })}
        confirmLabel={t("profile.employment.cancelRehire")}
        cancelLabel={t("profile.employment.keepRehire")}
        confirmDisabled={rehireTakes.isPending}
        destructive
        onCancelAction={() => setIsCancelingRehire(false)}
        onRunAction={async () => {
          const result = await cancelRehireAction({ userId: user.id });
          if (result.status !== ActionStatus.SUCCESS) return result.errorMessage ?? messageForError(null);
          setIsCancelingRehire(false);
          showSuccess(t("profile.employment.toast.rehireCanceled"));
          onWindowSaved();
          await invalidateEmployment(user.id);
          return null;
        }}
      >
        {rehireTakes.error && !rehireTakes.data && (
          <ErrorState compact error={rehireTakes.error} onRetry={() => void rehireTakes.refetch()}/>
        )}
        {rehireTakes.data && rehireTakes.data.roles.length + rehireTakes.data.policies.length > 0 && (
          <div className="text-body text-secondary">
            <p>{t("profile.employment.cancelRehireTakes")}</p>
            <ul className="mt-1.5 list-disc pl-5 text-primary">
              {rehireTakes.data.roles.length > 0 && (
                <li>{t("profile.employment.cancelRehireRoles", {
                  count: rehireTakes.data.roles.length, names: rehireTakes.data.roles.join(", "),
                })}</li>
              )}
              {rehireTakes.data.policies.length > 0 && (
                <li>{t("profile.employment.cancelRehirePolicies", {
                  count: rehireTakes.data.policies.length, names: rehireTakes.data.policies.join(", "),
                })}</li>
              )}
            </ul>
          </div>
        )}
      </ConfirmActionModal>
      <PositionHistoryWindow
        open={isShowingHistory}
        userId={user.id}
        firstName={firstName}
        onCloseAction={() => setIsShowingHistory(false)}
      />
      <EarlierWindow employment={openEarlier} onCloseAction={() => setOpenEarlier(null)}/>
      <ConfirmActionModal
        isOpen={isAskingInactive}
        title={t("profile.setInactive.title", { name: firstName })}
        description={t("profile.setInactive.description", { name: firstName })}
        confirmLabel={t("profile.header.setInactive")}
        isLoading={isSettingInactive}
        errorMessage={inactiveError}
        onCancelAction={() => {
          setIsAskingInactive(false);
          setInactiveError(null);
        }}
        onConfirmAction={setInactive}
      />
    </>
  );
});
EmploymentSection.displayName = "EmploymentSection";
