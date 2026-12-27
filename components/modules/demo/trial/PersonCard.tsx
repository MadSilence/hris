"use client";

import { useTranslations } from "next-intl";
import { Calendar03Icon, Mail01Icon } from "@hugeicons/core-free-icons";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/desact/avatar";
import { Icon } from "@/components/desact/icon";
import { TruncatedText } from "@/components/ui/DataTable";
import type { TrialPerson } from "@/models/demo";
import { initialsOf } from "@/models/user/personName";

const LINK =
  "inline-flex items-center gap-1.5 text-label text-accent-text hover:underline focus-visible:outline-none focus-visible:shadow-focus rounded-control";

/**
 * The trial's person at noddo. Both ways to reach them in every state — it is how a trial talks to a human; only
 * with a call already booked, or nowhere to book one, is booking left out, from the line as from the buttons.
 */
export function PersonCard({
  person,
  callBooked,
  onWrite,
  onBook,
}: {
  person: TrialPerson;
  callBooked: boolean;
  onWrite: () => void;
  /** Null when no call can be booked. */
  onBook: (() => void) | null;
}) {
  const t = useTranslations("demo.trial.person");
  return (
    <section className="flex flex-col gap-4 rounded-card border border-divider bg-card p-6">
      <div className="flex min-w-0 items-center gap-3.5">
        <Avatar className="size-14">
          {person.avatarUrl && <AvatarImage src={person.avatarUrl} alt="" />}
          <AvatarFallback name={person.name}>{initialsOf(person.name)}</AvatarFallback>
        </Avatar>
        <div className="flex min-w-0 flex-col">
          <TruncatedText text={person.name} className="text-account-section text-primary" />
          <span className="text-hint text-tertiary">{t("role")}</span>
        </div>
      </div>
      <p className="flex-1 text-body text-secondary">{callBooked ? t("lineCall") : onBook ? t("line") : t("lineWriteOnly")}</p>
      <div className="flex flex-wrap items-center gap-5">
        <button type="button" className={LINK} onClick={onWrite}>
          <Icon icon={Mail01Icon} size="sm" />
          {t("write")}
        </button>
        {!callBooked && onBook && (
          <button type="button" className={LINK} onClick={onBook}>
            <Icon icon={Calendar03Icon} size="sm" />
            {t("book")}
          </button>
        )}
      </div>
    </section>
  );
}
