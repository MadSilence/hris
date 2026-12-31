"use client";

import { useTranslations } from "next-intl";
import { Calendar03Icon, Mail01Icon, UserIcon } from "@hugeicons/core-free-icons";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/desact/avatar";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { TruncatedText } from "@/components/ui/DataTable";
import { SettingsSection } from "@/components/ui/SettingsSheet";
import type { TrialPerson } from "@/models/demo";
import { initialsOf } from "@/models/user/personName";

/**
 * The company's person at noddo. Both ways to reach them in every state; only with a call already booked, or nowhere
 * to book one, is booking left out, from the line as from the buttons.
 */
export function HelpSection({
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
    <SettingsSection icon={UserIcon} title={t("title")}>
      <div className="flex flex-wrap items-center gap-3.5">
        <Avatar className="size-11">
          {person.avatarUrl && <AvatarImage src={person.avatarUrl} alt="" />}
          <AvatarFallback name={person.name}>{initialsOf(person.name)}</AvatarFallback>
        </Avatar>
        <div className="flex min-w-32 flex-1 flex-col">
          <TruncatedText text={person.name} className="text-record font-semibold text-primary" />
          <span className="text-label font-normal text-tertiary">{t("role")}</span>
        </div>
        <Button type="button" variant="secondary" onClick={onWrite}>
          <Icon icon={Mail01Icon} size="sm" />
          {t("write")}
        </Button>
        {!callBooked && onBook && (
          <Button type="button" variant="secondary" onClick={onBook}>
            <Icon icon={Calendar03Icon} size="sm" />
            {t("book")}
          </Button>
        )}
      </div>
      <p className="text-hint text-tertiary">{callBooked ? t("lineCall") : onBook ? t("line") : t("lineWriteOnly")}</p>
    </SettingsSection>
  );
}
