"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { Notification03Icon, SignatureIcon } from "@hugeicons/core-free-icons";
import type { SendingPersonRef, SendingPersonRow } from "@/api/modules/documentSendings/dto";
import type { EnvelopeDTO } from "@/api/modules/signing/dto";
import { ActionStatus } from "@/components/models/ActionStatus";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Skeleton } from "@/components/desact/skeleton";
import { ErrorState } from "@/components/feedback/ErrorState";
import BackLink from "@/components/layout/BackLink";
import { useIsDemo } from "@/components/modules/demo";
import { percent, StatsPlaque, StatsPlaqueSkeleton } from "@/components/modules/forms/answers";
import { firstNameOf } from "@/components/modules/forms/send";
import { SendForSignatureDialog, stepsFrom } from "@/components/modules/signing/components/SendForSignatureDialog";
import { useInvalidateSigning } from "@/components/modules/signing/hooks/useSigning";
import { daysUntil, useShortDates } from "@/lib/date";
import { showActionError, showSuccess } from "@/lib/errors/errorToast";
import { remindSendingAction } from "../actions";
import { useDocumentSending, useWhenSent } from "../hooks";
import { LEFT_OUT_PARAM } from "../lib/sendingLinks";
import { useSentTo } from "../lib/useSentTo";
import { CancelSendingDialog } from "./CancelSendingDialog";
import { LeftOutWindow } from "./LeftOutWindow";
import { NoticeLine } from "./NoticeLine";
import { PersonCopyWindow } from "./PersonCopyWindow";
import { SendingPeople } from "./SendingPeople";

type OpenRow = SendingPersonRow & { person: SendingPersonRef };

const ToDocuments: React.FC = () => {
  const t = useTranslations("documentSendings.page");
  return <BackLink parent={{ href: "/documents?view=signing", label: t("back") }} />;
};

/** One sending: how many signed, who has not, and who was left out. */
export const SendingContainer: React.FC<{ sendingId: string }> = ({ sendingId }) => {
  const t = useTranslations("documentSendings");
  const dates = useShortDates();
  const router = useRouter();
  const pathname = usePathname();
  const search = useSearchParams();
  const invalidate = useInvalidateSigning();
  const isDemo = useIsDemo();
  const sentTo = useSentTo();
  const sending = useDocumentSending(sendingId);
  useWhenSent(sending.data?.status === "SENDING" ? 1 : 0);

  const [canceling, setCanceling] = React.useState(false);
  const [opened, setOpened] = React.useState<OpenRow | null>(null);
  const [again, setAgain] = React.useState<{ envelope: EnvelopeDTO; person: SendingPersonRef } | null>(null);
  const [reminding, setReminding] = React.useState<ReadonlySet<string>>(new Set());
  const [remindingAll, setRemindingAll] = React.useState(false);
  // The server reminds behind its answer, so whom this page has reminded is kept here too.
  const [reminded, setReminded] = React.useState<ReadonlySet<string> | "all">(new Set());

  if (sending.isError) {
    return (
      <div className="flex flex-col gap-6">
        <ToDocuments />
        <ErrorState error={sending.error} title={t("page.error")} message={t("page.errorBody")} onRetry={() => void sending.refetch()} />
      </div>
    );
  }
  if (!sending.data) {
    return (
      <div className="flex flex-col gap-6" aria-busy="true">
        <ToDocuments />
        <div className="flex items-center gap-3">
          <Skeleton className="size-11" />
          <Skeleton className="h-7 w-64" />
        </div>
        <StatsPlaqueSkeleton />
      </div>
    );
  }

  const data = sending.data;
  const got = data.total - data.skipped;
  const notSigned = Math.max(0, got - data.signed);
  const canceled = data.status === "CANCELLED";
  const mayCancel = data.mayManage && !canceled && (data.status === "SENDING" || data.waiting > 0);
  const toRemind = canceled || reminded === "all" ? 0 : data.remindable;
  const days = daysUntil(data.expiresAt);
  const dueHint = canceled
    ? t("page.stats.canceled")
    : days < 0
      ? t("page.stats.passed")
      : days === 0
        ? t("page.stats.today")
        : days === 1
          ? t("page.stats.tomorrow")
          : t("page.stats.inDays", { count: days });

  const showLeftOut = (open: boolean) => {
    const params = new URLSearchParams(search?.toString() ?? "");
    if (open) params.set(LEFT_OUT_PARAM, "1");
    else params.delete(LEFT_OUT_PARAM);
    const text = params.toString();
    router.replace(text ? `${pathname}?${text}` : pathname, { scroll: false });
  };

  const remind = async (person: SendingPersonRef | null) => {
    if (person) setReminding((now) => new Set(now).add(person.id));
    else setRemindingAll(true);
    const result = await remindSendingAction({ id: data.id, userIds: person ? [person.id] : null });
    if (result.status === ActionStatus.SUCCESS) {
      setReminded((now) => (!person || now === "all" ? "all" : new Set(now).add(person.id)));
      showSuccess(person ? t("page.remindedOne", { name: firstNameOf(person) ?? person.name }) : t("page.reminded", { count: result.data?.count ?? toRemind }));
      void invalidate();
    } else showActionError(result);
    setRemindingAll(false);
    if (person) setReminding((now) => new Set([...now].filter((id) => id !== person.id)));
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <ToDocuments />
        <header className="flex flex-wrap items-center gap-3">
          <span className="grid size-11 shrink-0 place-items-center rounded-update-row border border-divider bg-card text-accent shadow-card">
            <Icon icon={SignatureIcon} size="md" />
          </span>
          <h1 className="min-w-0 flex-1 truncate text-form-title text-primary" title={data.title}>{data.title}</h1>
          <div className="flex flex-wrap items-center gap-3">
            {mayCancel && (
              <Button type="button" variant="secondary" onClick={() => setCanceling(true)}>{t("page.cancel")}</Button>
            )}
            {data.mayManage && toRemind > 0 && (
              <Button type="button" variant="secondary" loading={remindingAll} onClick={() => void remind(null)}>
                <Icon icon={Notification03Icon} size="sm" />
                {t("page.remind", { count: toRemind })}
              </Button>
            )}
          </div>
        </header>
      </div>

      <StatsPlaque
        done={{ label: t("page.stats.signed"), count: data.signed, of: t("page.stats.of", { count: got }), share: percent(data.signed, got) }}
        waiting={{ label: t("page.stats.notSigned", { count: notSigned }), count: notSigned, unit: t("page.stats.people", { count: notSigned }) }}
        due={{ label: t("page.stats.due"), value: dates.date(data.expiresAt, { weekday: true }), hint: dueHint }}
        to={{ label: t("page.stats.sentTo"), value: sentTo(data), hint: t("page.stats.sentOn", { date: dates.date(data.sentAt, { weekday: true }) }) }}
      />

      {data.status !== "SENDING" && data.skipped > 0 && (
        <NoticeLine
          action={
            <button type="button" onClick={() => showLeftOut(true)} className="rounded-control outline-none hover:underline focus-visible:shadow-focus">
              {t("notice.seeWho")}
            </button>
          }
        >
          {t("notice.short", { count: data.skipped })}
        </NoticeLine>
      )}

      <SendingPeople
        sending={data}
        notSigned={notSigned}
        reminding={reminding}
        reminded={(id) => reminded === "all" || reminded.has(id)}
        onRemind={(row) => row.person && void remind(row.person)}
        onOpen={(row) => row.person && setOpened({ ...row, person: row.person })}
      />

      {search?.get(LEFT_OUT_PARAM) === "1" && <LeftOutWindow sending={data} onClose={() => showLeftOut(false)} />}
      {canceling && (
        <CancelSendingDialog
          sending={data}
          waiting={notSigned}
          onClose={() => setCanceling(false)}
          onDone={() => {
            setCanceling(false);
            void invalidate();
          }}
        />
      )}
      {opened && (
        <PersonCopyWindow
          row={opened}
          title={data.title}
          mayManage={data.mayManage}
          onClose={() => setOpened(null)}
          onChanged={() => void invalidate()}
          onSendAgain={(envelope) => {
            setAgain({ envelope, person: opened.person });
            setOpened(null);
          }}
        />
      )}
      {again?.envelope.sourceDocumentId && (
        <SendForSignatureDialog
          open
          documentId={again.envelope.sourceDocumentId}
          fileName={again.envelope.title}
          person={{ id: again.person.id, name: again.person.name }}
          manager={null}
          demo={isDemo}
          initialSteps={stepsFrom(again.envelope)}
          initialTitle={again.envelope.title}
          onCloseAction={() => setAgain(null)}
          onSentAction={() => {
            setAgain(null);
            void invalidate();
          }}
        />
      )}
    </div>
  );
};
