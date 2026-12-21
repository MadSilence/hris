"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Clock01Icon, SentIcon, Tick02Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Skeleton } from "@/components/desact/skeleton";
import { useCanAccess } from "@/components/auth/useAccess";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { useUser } from "@/components/hooks/useUser/useUser";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider";
import { FilterChip } from "@/components/ui/FilterChip";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useShortDates } from "@/lib/date";
import { cn } from "@/lib/cn";
import type { FormPerson, ProfileForm } from "@/models/forms";
import { displayName, givenName } from "@/models/user/personName";
import { PersonAnswersWindow } from "../answers";
import { usePersonForms, useProfileAnswers } from "../hooks";
import { SendFormDialog } from "../send";
import { FormIconTile, useFormTitle } from "../shared";
import { profileChipCounts, profileFormsFor, type ProfileChip } from "./profileForms";

const ProfileFormCard: React.FC<{ form: ProfileForm; own: boolean; onOpenAnswers: () => void }> = ({ form, own, onOpenAnswers }) => {
  const t = useTranslations("formsAnswers.profile");
  const formName = useFormTitle();
  const dates = useShortDates();
  const opensAnswers = form.answered && form.mayRead;
  const line = form.answered
    ? t("answeredOn", { date: dates.date(form.answeredAt, { weekday: true }) })
    : form.closedAt
      ? t("closed", { date: dates.date(form.closedAt) })
      : form.dueOn
        ? t("due", { date: dates.date(form.dueOn, { weekday: true }) })
        : t("noDue");

  const body = (
    <>
      <div className="flex items-start justify-between gap-2">
        <FormIconTile colour={form.look.colour} icon={form.look.icon} />
        {form.answered ? (
          <StatusBadge status="approved" icon={Tick02Icon} label={t("answered")} />
        ) : (
          <StatusBadge status="inactive" icon={Clock01Icon} label={t("waiting")} />
        )}
      </div>
      <div className="flex items-end gap-2">
        <div className="flex min-w-0 flex-1 flex-col gap-1.5">
          <span className="truncate text-card-title font-semibold text-primary" title={formName(form.name)}>
            {formName(form.name)}
          </span>
          <span className="text-label whitespace-nowrap text-tertiary">{line}</span>
        </div>
        {own && form.mayOpen && (
          <Button asChild variant="secondary" size="sm">
            <Link href={`/forms/answer/${form.recipientId}`}>{t("openForm")}</Link>
          </Button>
        )}
      </div>
    </>
  );

  const card = "flex min-h-[134px] flex-col justify-between gap-1.5 rounded-card border border-divider bg-card p-4 text-left shadow-card";
  if (!opensAnswers) return <li className={card}>{body}</li>;
  return (
    <li className="flex">
      <button
        type="button"
        onClick={onOpenAnswers}
        aria-label={t("seeAnswers", { name: formName(form.name) })}
        className={cn(card, "w-full cursor-pointer outline-none hover:bg-subtle focus-visible:shadow-focus")}
      >
        {body}
      </button>
    </li>
  );
};

/**
 * A person's Forms tab: every form they were sent, newest first, as cards. An answered card opens the answers; on
 * one's own profile a waiting card opens the form. Anonymous sendings never show here — the server leaves them out.
 */
export function PersonFormsTab({ userId }: { userId: string }) {
  const t = useTranslations("formsAnswers.profile");
  const tPeople = useTranslations("formsAnswers.answers.people");
  const tForms = useTranslations("forms");
  const { user: viewer } = useCurrentUser();
  const own = Boolean(viewer?.id) && viewer?.id === userId;
  const subject = useUser(userId);
  const canSend = useCanAccess("FORMS.FORM", "EDIT") && !own && !subject.data?.erasedAt;
  const forms = usePersonForms(userId);
  const [chip, setChip] = React.useState<ProfileChip>("ALL");
  const [sending, setSending] = React.useState(false);
  const [open, setOpen] = React.useState<ProfileForm | null>(null);
  const answers = useProfileAnswers(open?.recipientId ?? null);
  const formName = useFormTitle();

  const person: FormPerson | null = subject.data
    ? { id: userId, name: displayName(subject.data), avatarUrl: subject.data.avatarUrl ?? null, jobTitle: null, team: null }
    : { id: userId, name: "", avatarUrl: null, jobTitle: null, team: null };

  if (forms.error) {
    return <ErrorState error={forms.error} title={t("error.title")} message={t("error.description")} onRetry={() => void forms.refetch()} />;
  }

  const all = forms.data ?? [];
  const counts = profileChipCounts(all);
  const list = profileFormsFor(all, chip);

  const sendButton = canSend && (
    <Button type="button" onClick={() => setSending(true)}>
      <Icon icon={SentIcon} size="sm" />
      {tForms("sendAForm")}
    </Button>
  );

  return (
    <div className="flex flex-col gap-5" data-test="person-forms">
      {forms.isLoading ? (
        <>
          <div className="flex gap-2">
            <FilterChip selected>{tPeople("all")}</FilterChip>
          </div>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-busy="true">
            {[0, 1, 2, 3].map((i) => (
              <li key={i}>
                <Skeleton className="h-[134px] w-full rounded-card" />
              </li>
            ))}
          </ul>
        </>
      ) : all.length === 0 ? (
        <>
          {sendButton && <div className="flex justify-end">{sendButton}</div>}
          <EmptyState
          scene="forms"
          title={t("empty.title")}
          description={
            own
              ? t("empty.own")
              : t("empty.other", { name: subject.data ? givenName(subject.data) : "", pronoun: subject.data?.pronouns ?? "THEY" })
          }
          />
        </>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <FilterChip selected={chip === "ALL"} count={counts.ALL} onClick={() => setChip("ALL")}>
              {tPeople("all")}
            </FilterChip>
            <FilterChip selected={chip === "WAITING"} count={counts.WAITING} onClick={() => setChip("WAITING")}>
              {tPeople("waiting")}
            </FilterChip>
            <FilterChip selected={chip === "ANSWERED"} count={counts.ANSWERED} onClick={() => setChip("ANSWERED")}>
              {tPeople("answered")}
            </FilterChip>
            {sendButton && <div className="ml-auto">{sendButton}</div>}
          </div>
          <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {list.map((f) => (
              <ProfileFormCard key={f.recipientId} form={f} own={own} onOpenAnswers={() => setOpen(f)} />
            ))}
          </ul>
        </>
      )}

      <PersonAnswersWindow
        open={open !== null}
        onOpenChange={(o) => !o && setOpen(null)}
        data={answers.data}
        isLoading={answers.isLoading}
        error={answers.error}
        onRetry={() => void answers.refetch()}
        sendingId={open?.sendingId ?? null}
        title={open ? formName(open.name) : ""}
        form={open ? { name: formName(open.name), look: open.look } : undefined}
      />
      {canSend && <SendFormDialog open={sending} onOpenChange={setSending} form={null} person={person} />}
    </div>
  );
}
