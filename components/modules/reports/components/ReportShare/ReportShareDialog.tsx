"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Copy01Icon, InformationCircleIcon, Link01Icon, MoreHorizontalIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { InlineAlert } from "@/components/desact/alert";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/desact/dropdown-menu";
import { DatePicker } from "@/components/ui/DatePicker";
import {
  ShareConfirm,
  ShareDialog,
  ShareGranteeField,
  ShareGranteeList,
  ShareLinkRow,
  type ShareCandidate,
  type ShareGrantee,
  type ShareRole,
} from "@/components/ui/ShareDialog";
import { useCanAccess } from "@/components/auth/useAccess";
import { useOptionalCompanyData } from "@/components/providers/CompanyDataProvider/companyDataContext";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { searchService } from "@/components/modules/search/services";
import {
  useChangeReportPublicationEnd,
  useCopyReadyReport,
  usePublishReport,
  useReport,
  useReportDataset,
  useReportPublications,
  useReportSharePreview,
  useReportShares,
  useRestoreReportPublication,
  useRevokeReportPublication,
  useSavedReportRun,
  useShareReport,
  useUpdateReportShare,
} from "@/components/modules/reports/hooks";
import type { ReportDefinition, ReportGrantee, ReportShareDTO } from "@/api/modules/reports/dto";
import { showError, showSuccess } from "@/lib/errors/errorToast";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import { showUndoToast } from "@/lib/feedback/undoToast";
import { dateToISO, useDateFormatter } from "@/lib/date";
import { displayName } from "@/models/user/personName";
import {
  candidatesOf,
  fieldsOfDefinition,
  GRANTEE_SEARCH_KINDS,
  lastDayOfLink,
  liveLinkOf,
  measuresPay,
  publicReportUrl,
  sensitiveFieldsOf,
} from "./reportShareLink";
import { useHint } from "@/components/modules/hints";

/** The engine's ceiling for a link's life. */
const MAX_LINK_DAYS = 90;

const SEARCH_LIMIT = 5;

const searchGrantees = async (q: string): Promise<ShareCandidate[]> =>
  candidatesOf(await searchService.search({ q, kinds: GRANTEE_SEARCH_KINDS, limit: SEARCH_LIMIT }));

const granteeOf = (share: ReportShareDTO): ReportGrantee => ({
  granteeType: share.granteeType,
  granteeId: share.granteeId,
  permission: share.permission,
});

const daysFromToday = (days: number) => {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return dateToISO(d);
};

/** A ready report as Share sees it: it has no id of its own until the reader's copy is made. */
export type ReadyShareSource = { key: string; name: string; definition: ReportDefinition };

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
} & ({ reportId: string; ready?: undefined } | { reportId?: undefined; ready: ReadyShareSource });

/**
 * Share a report: its owner grants people, teams, departments and roles inside the company, and — with
 * `REPORTS.REPORT` MANAGE — makes one public link to a frozen snapshot. Every change applies at once; Remove and Turn
 * off are taken back from their toast.
 *
 * A ready report is shared as the reader's own copy, and the copy is made by the first person added or the link
 * created — opening and closing the window leaves nothing behind in Mine.
 */
export const ReportShareDialog: React.FC<Props> = ({ reportId: givenId, ready, open, onOpenChange }) => {
  const t = useTranslations("share");
  const tReports = useTranslations("reports.share");
  const [copy, setCopy] = React.useState<{ id: string; link: boolean } | null>(null);
  const reportId = givenId ?? copy?.id ?? null;
  const report = useReport(open ? reportId : null);
  const isOwner = report.data?.level === "OWNER";
  const { user: currentUser } = useCurrentUser();
  const canPublish = useCanAccess("REPORTS.REPORT", "MANAGE");
  const shares = useReportShares(open && isOwner ? reportId : null);
  const [confirming, setConfirming] = React.useState(false);

  const share = useShareReport();
  const update = useUpdateReportShare();
  // Taken away and held: gone from the list at once, back if it is undone or refused.
  const [leaving, setLeaving] = React.useState<string[]>([]);
  const copyReady = useCopyReadyReport();

  const grantees: ReportGrantee[] = React.useMemo(() => (shares.data ?? []).map(granteeOf), [shares.data]);
  const preview = useReportSharePreview(reportId, { grantees }, open && isOwner);

  const grant = (id: string, candidate: ShareCandidate) =>
    share.mutate(
      { id, body: { grantees: [{ granteeType: candidate.kind, granteeId: candidate.id, permission: "VIEW" }] } },
      { onError: showError },
    );

  const makeCopy = (then: (id: string) => void) => {
    if (!ready || copyReady.isPending) return;
    copyReady.mutate(ready.key, { onSuccess: (made) => then(made.id), onError: showError });
  };

  const add = (candidate: ShareCandidate) => {
    if (reportId) {
      grant(reportId, candidate);
      return;
    }
    makeCopy((id) => {
      setCopy({ id, link: false });
      grant(id, candidate);
    });
  };

  const shareOf = (row: ShareGrantee) => shares.data?.find((s) => s.id === row.key);

  const changeRole = (row: ShareGrantee, permission: ShareRole) => {
    if (!reportId) return;
    update.mutate({ id: reportId, shareId: row.key, body: { permission } }, { onError: showError });
  };

  const remove = (row: ShareGrantee) => {
    const removed = shareOf(row);
    if (!removed || !reportId) return;
    const back = () => setLeaving((ids) => ids.filter((each) => each !== removed.id));
    setLeaving((ids) => [...ids, removed.id]);
    // Held: sharing again would tell them a second time.
    void holdWithUndo({
      kind: "REPORT_UNSHARE",
      targetId: reportId,
      payload: { shareId: removed.id },
      message: t("removed", { name: row.name }),
      invalidate: () => shares.refetch(),
      onUndone: back,
      onSettled: back,
    }).then((held) => {
      if (!held) back();
    });
  };

  const rows: ShareGrantee[] = [
    {
      key: "owner",
      kind: "PERSON",
      name: report.data?.ownerName ?? "",
      avatarUrl: isOwner ? (currentUser?.avatarUrl ?? null) : null,
      role: "OWNER",
      you: true,
    },
    ...(shares.data ?? []).filter((s) => !leaving.includes(s.id)).map((s) => ({
      key: s.id,
      kind: s.granteeType,
      name: s.granteeName ?? "",
      avatarUrl: s.avatarUrl ?? null,
      subtitle: s.subtitle ?? (s.memberCount != null ? t("memberCount", { count: s.memberCount }) : null),
      role: s.permission,
      note: s.granteeType === "PERSON" && s.seesLess ? tReports("seesLess", { name: s.firstName || s.granteeName || "" }) : null,
    })),
  ];

  const taken = (candidate: ShareCandidate) =>
    (candidate.kind === "PERSON" && candidate.id === report.data?.ownerUserId) ||
    grantees.some((g) => g.granteeType === candidate.kind && g.granteeId === candidate.id);

  const link = reportId ? (
    <ReportPublicLink
      reportId={reportId}
      enabled={open}
      canPublish={canPublish}
      onConfirm={() => setConfirming(true)}
      confirming={confirming}
      onConfirmDone={() => setConfirming(false)}
      createOnArrival={copy?.link ?? false}
    />
  ) : ready && canPublish ? (
    <ReadyPublicLink
      definition={ready.definition}
      busy={copyReady.isPending}
      onCreate={() => makeCopy((id) => setCopy({ id, link: true }))}
    />
  ) : null;

  const note = ready ? (
    <p data-slot="share-ready-copy" className="mb-4 flex items-center gap-2 rounded-popover bg-subtle px-3 py-2.5 text-label font-normal text-secondary">
      <Icon icon={InformationCircleIcon} size="sm" className="shrink-0 text-tertiary" />
      {tReports("readyCopy")}
    </p>
  ) : null;

  const people = reportId ? (
    isOwner ? (
      <>
        {note}
        <ShareGranteeField searchKey="REPORT" search={searchGrantees} taken={taken} onPick={add} />
        <ShareGranteeList grantees={rows} loading={shares.isLoading} onRoleChange={changeRole} onRemove={remove} />
        <OwnAccessNote />
        <SharePreviewNote preview={preview.data} />
      </>
    ) : undefined
  ) : ready ? (
    <>
      {note}
      <ReadyPeople busy={copyReady.isPending} onPick={add} />
      <OwnAccessNote />
    </>
  ) : undefined;

  return (
    <ShareDialog
      open={open}
      onOpenChange={(next) => {
        if (!next) setConfirming(false);
        onOpenChange(next);
      }}
      title={t("title", { name: report.data?.name ?? ready?.name ?? "" })}
      people={people}
      link={link ?? undefined}
      confirm={confirming && reportId ? link ?? undefined : undefined}
    />
  );
};

/** Always there: two readers of one report may see different numbers, and neither is wrong. */
const OwnAccessNote: React.FC = () => {
  const t = useTranslations("reports.share");
  return <p data-test="share-own-access" className="mt-2 text-label font-normal text-tertiary">{t("ownAccess")}</p>;
};

/** The people half before the copy exists: the field, and the reader alone as its owner-to-be. */
const ReadyPeople: React.FC<{ busy: boolean; onPick: (candidate: ShareCandidate) => void }> = ({ busy, onPick }) => {
  const { user, userId } = useCurrentUser();
  const name = user ? displayName(user) : "";
  return (
    <>
      <ShareGranteeField
        searchKey="REPORT"
        search={searchGrantees}
        taken={(candidate) => candidate.kind === "PERSON" && candidate.id === userId}
        onPick={onPick}
        disabled={busy}
      />
      <ShareGranteeList
        grantees={[{ key: "owner", kind: "PERSON", name, avatarUrl: user?.avatarUrl ?? null, role: "OWNER", you: true }]}
        loading={false}
        onRoleChange={() => undefined}
        onRemove={() => undefined}
      />
    </>
  );
};

/** The link row before the copy exists: Create link makes the copy, then the link on it. */
const ReadyPublicLink: React.FC<{ definition: ReportDefinition; busy: boolean; onCreate: () => void }> = ({
  definition,
  busy,
  onCreate,
}) => {
  const t = useTranslations("share");
  const company = useOptionalCompanyData()?.company?.name ?? "";
  const names = definition.shape === "TABLE" || definition.shape === "CHANGES";
  const linkHint = useHint("public-link", Boolean(company), { values: { company } });
  return (
    <ShareLinkRow
      icon={Link01Icon}
      title={t("publicLink.off")}
      hint={names ? t("publicLink.offHintNames", { company }) : t("publicLink.offHint", { company })}
      actions={
        <Button type="button" {...linkHint} variant="secondary" size="sm" loading={busy} onClick={onCreate}>
          {t("publicLink.create")}
        </Button>
      }
    />
  );
};

/** Who of the people reached will not see which field — the engine's own count, before anyone opens the report. */
const SharePreviewNote: React.FC<{ preview: ReturnType<typeof useReportSharePreview>["data"] }> = ({ preview }) => {
  const t = useTranslations("share");
  if (!preview || (preview.hiddenFields.length === 0 && preview.noAccessCount === 0 && preview.noDatasetCount === 0)) return null;
  return (
    <InlineAlert tone="info" title={t("preview.title")} className="mt-2">
      <ul className="flex flex-col text-secondary">
        {preview.noAccessCount > 0 ? <li>{t("preview.noAccess", { count: preview.noAccessCount })}</li> : null}
        {preview.noDatasetCount > 0 ? <li>{t("preview.noDataset", { count: preview.noDatasetCount })}</li> : null}
        {preview.hiddenFields.map((f) => (
          <li key={f.fieldId}>{t("preview.hidden", { count: f.peopleCount, field: f.label })}</li>
        ))}
      </ul>
    </InlineAlert>
  );
};

/**
 * The public link's row, and the second yes it asks before a link with names, money or sensitive fields. One component
 * renders both, so the question and the row share what they know about the report.
 */
const ReportPublicLink: React.FC<{
  reportId: string;
  enabled: boolean;
  canPublish: boolean;
  confirming: boolean;
  onConfirm: () => void;
  onConfirmDone: () => void;
  /** The reader asked for a link before the report existed: make it as soon as the report is read. */
  createOnArrival?: boolean;
}> = ({ reportId, enabled, canPublish, confirming, onConfirm, onConfirmDone, createOnArrival = false }) => {
  const t = useTranslations("share");
  const formatDate = useDateFormatter();
  const company = useOptionalCompanyData()?.company?.name ?? "";
  const report = useReport(enabled ? reportId : null);
  const definition = report.data?.definition;
  const publications = useReportPublications(reportId, enabled && Boolean(report.data));
  const dataset = useReportDataset(definition?.dataset ?? undefined, enabled && canPublish && Boolean(definition));
  const names = definition?.shape === "TABLE" || definition?.shape === "CHANGES";
  const people = useSavedReportRun(reportId, {}, enabled && canPublish && names);
  const publish = usePublishReport();
  const revoke = useRevokeReportPublication();
  const restore = useRestoreReportPublication();
  const changeEnd = useChangeReportPublicationEnd();
  const [pickingEnd, setPickingEnd] = React.useState(false);
  const { userId } = useCurrentUser();

  const live = liveLinkOf(publications.data);
  // Closing what you opened stays possible after losing MANAGE; the server lets the publisher revoke their own.
  const canTurnOff = canPublish || (live != null && live.publishedBy === userId);
  const fields = fieldsOfDefinition(definition);
  const sensitive = sensitiveFieldsOf(fields, dataset.data?.fields);
  const pay = measuresPay(definition);
  const needsYes = names || sensitive.length > 0 || pay;

  // The yeses travel only from the question: a click that skipped it says no to both.
  const create = (confirmed: boolean) =>
    publish.mutate(
      {
        id: reportId,
        body: {
          fields,
          confirmPeople: confirmed && names ? true : null,
          confirmSensitive: confirmed && (sensitive.length > 0 || pay) ? true : null,
        },
      },
      {
        onSuccess: () => onConfirmDone(),
        onError: (error) => {
          onConfirmDone();
          showError(error);
        },
      },
    );

  const arrived = React.useRef(false);
  const readyToCreate =
    createOnArrival &&
    canPublish &&
    Boolean(report.data) &&
    Boolean(publications.data) &&
    !dataset.isLoading &&
    !publish.isPending;
  React.useEffect(() => {
    if (!readyToCreate || arrived.current) return;
    arrived.current = true;
    if (live) return;
    if (needsYes) onConfirm();
    else create(false);
  });

  const copy = async () => {
    const token = live?.token ?? null;
    if (!token) {
      showError(new Error(t("publicLink.unavailable")));
      return;
    }
    try {
      await navigator.clipboard.writeText(publicReportUrl(window.location.origin, token));
      showSuccess(t("copied"));
    } catch {
      showError(new Error(t("copyFailed")));
    }
  };

  const turnOff = () => {
    if (!live) return;
    const id = live.id;
    revoke.mutate(id, {
      onError: showError,
      // Undo turns the link back on, which only MANAGE may do: a publisher without it gets no Undo that would fail.
      onSuccess: () =>
        canPublish
          ? showUndoToast({ message: t("publicLink.turnedOff"), onUndo: () => restore.mutateAsync(id) })
          : showSuccess(t("publicLink.turnedOff")),
    });
  };

  const linkHint = useHint("public-link", canPublish && !live && Boolean(company), { values: { company } });

  if (confirming) {
    const count = people.data?.total ?? people.data?.rows.length ?? 0;
    return (
      <ShareConfirm
        title={names ? t("confirmNames.title") : t("confirmSensitive.title")}
        confirmLabel={names ? t("confirmNames.confirm") : t("confirmSensitive.confirm")}
        busy={publish.isPending}
        onCancel={onConfirmDone}
        onConfirm={() => create(true)}
      >
        {names ? <p>{t("confirmNames.body", { count })}</p> : null}
        {sensitive.length > 0 ? (
          <p>{t("confirmSensitive.body", { fields: sensitive.map((f) => f.label).join(", ") })}</p>
        ) : null}
        {pay && sensitive.length === 0 ? <p>{t("confirmSensitive.pay")}</p> : null}
      </ShareConfirm>
    );
  }

  if (live) {
    const until = lastDayOfLink(live.expiresAt);
    return (
      <ShareLinkRow
        icon={Link01Icon}
        active
        title={t("publicLink.on")}
        hint={t("publicLink.onHint", { date: formatDate(until, { style: "medium" }), count: live.viewCount })}
        actions={
          <>
            <Button type="button" variant="secondary" size="sm" onClick={() => void copy()}>
              <Icon icon={Copy01Icon} size="sm" />
              {t("copy")}
            </Button>
            {canTurnOff ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button type="button" variant="ghost" size="icon-sm" aria-label={t("publicLink.menu")}>
                    <Icon icon={MoreHorizontalIcon} size="sm" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="min-w-48">
                  {canPublish ? (
                    <>
                      <DropdownMenuItem onSelect={() => setPickingEnd(true)}>
                        {t("publicLink.changeEnd")}
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                    </>
                  ) : null}
                  <DropdownMenuItem variant="destructive" onSelect={turnOff}>
                    {t("publicLink.turnOff")}
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : null}
          </>
        }
      >
        {pickingEnd ? (
          <div className="pl-11">
            <DatePicker
              value={until}
              clearable={false}
              min={daysFromToday(1)}
              max={daysFromToday(MAX_LINK_DAYS)}
              ariaLabel={t("publicLink.endDate")}
              className="w-56"
              onChange={(next) => {
                if (!next || next === until) return;
                changeEnd.mutate(
                  { publicationId: live.id, body: { expiresAt: next } },
                  { onError: showError, onSuccess: () => setPickingEnd(false) },
                );
              }}
            />
          </div>
        ) : null}
      </ShareLinkRow>
    );
  }

  if (!canPublish) return null;
  return (
    <ShareLinkRow
      icon={Link01Icon}
      title={t("publicLink.off")}
      hint={names ? t("publicLink.offHintNames", { company }) : t("publicLink.offHint", { company })}
      actions={
        <Button
          type="button"
          {...linkHint}
          variant="secondary"
          size="sm"
          loading={publish.isPending}
          disabled={!report.data || dataset.isLoading}
          onClick={() => (needsYes ? onConfirm() : create(false))}
        >
          {t("publicLink.create")}
        </Button>
      }
    />
  );
};
