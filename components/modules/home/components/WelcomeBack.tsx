"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { InboxIcon, Megaphone01Icon } from "@hugeicons/core-free-icons";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/desact/avatar";
import { Button } from "@/components/desact/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/desact/dialog";
import { Icon } from "@/components/desact/icon";
import { WaveRings } from "@/components/desact/nod";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { useShortDates } from "@/lib/date";
import { listInSentence } from "@/lib/listInSentence";
import type { WelcomeBack as WelcomeBackData } from "@/models/home";
import { givenName, initialsOf } from "@/models/user/personName";
import { useHomeMoments, useMomentSeen } from "../hooks/useHomeMoments";

const NAMED = 2;

const Row: React.FC<{ face: React.ReactNode; title: string; line: string | null }> = ({ face, title, line }) => (
  <li className="flex items-center gap-5">
    {face}
    <span className="flex min-w-0 flex-col gap-0.5">
      <span className="text-moment-title break-words text-primary">{title}</span>
      {line && <span className="text-body text-secondary">{line}</span>}
    </span>
  </li>
);

const Tile: React.FC<{ icon: React.ComponentProps<typeof Icon>["icon"] }> = ({ icon }) => (
  <span className="flex size-14 shrink-0 items-center justify-center rounded-card bg-accent-subtle text-accent-text">
    <Icon icon={icon} size="lg" />
  </span>
);

const Rows: React.FC<{ back: WelcomeBackData }> = ({ back }) => {
  const t = useTranslations("home");
  const locale = useLocale();
  const dates = useShortDates();
  /** "Emma Brown and Tom Wilson"; from the third on, how many more. */
  const names = (people: string[]) => {
    const unique = [...new Set(people)];
    const named = unique.length > NAMED + 1 ? unique.slice(0, NAMED) : unique;
    const more = unique.length - named.length;
    return listInSentence(more > 0 ? [...named, t("moments.back.others", { count: more })] : named, "conjunction", locale);
  };
  const [first] = back.joined;
  const oneDay = back.joined.every((p) => p.startedOn === first.startedOn);
  return (
    <ul className="mt-10 flex flex-col gap-7">
      {first && (
        <Row
          face={
            <Avatar className="size-14 text-section-title">
              {first.avatarUrl && <AvatarImage src={first.avatarUrl} alt="" />}
              <AvatarFallback name={first.name}>{initialsOf(first.name)}</AvatarFallback>
            </Avatar>
          }
          title={t("moments.back.joined", { name: names(back.joined.map((p) => p.name)) })}
          line={oneDay ? t("moments.back.started", { date: dates.long(first.startedOn, { weekday: true, hideYear: true }) }) : null}
        />
      )}
      {back.news && (
        <Row
          face={<Tile icon={Megaphone01Icon} />}
          title={back.news.title}
          line={back.news.authorName ? t("moments.back.newsFrom", { name: back.news.authorName }) : null}
        />
      )}
      {back.requests.length > 0 && (
        <Row
          face={<Tile icon={InboxIcon} />}
          title={t("moments.back.requests", { count: back.requests.length })}
          line={t("moments.back.from", { names: names(back.requests) })}
        />
      )}
    </ul>
  );
};

/** Over Home, once, on the first visit after time off that has ended: at most three things that happened meanwhile. */
export const WelcomeBack: React.FC = () => {
  const t = useTranslations("home");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const { user } = useCurrentUser();
  const { data } = useHomeMoments();
  const { welcomedBack } = useMomentSeen();
  const back = data?.welcomeBack;
  if (!back) return null;
  const things = [back.joined.length > 0, back.news !== null, back.requests.length > 0].filter(Boolean).length;
  if (things === 0) return null;
  const name = givenName(user ?? {});
  const close = () => welcomedBack(back.lastDay);

  return (
    <Dialog open onOpenChange={(open) => { if (!open) close(); }}>
      <DialogContent frame="simple" className="px-6 pt-12 pb-11 sm:max-w-[680px] sm:px-16">
        <div className="flex flex-col items-center gap-1.5 text-center">
          <WaveRings count={5} size="md" className="mb-3 text-accent" />
          <DialogTitle className="text-moment-greeting break-words">
            {t("moments.back.title", { hasName: name ? "yes" : "no", name })}
          </DialogTitle>
          <DialogDescription className="text-ai-text text-secondary">
            {t("moments.back.line", { count: things, days: back.days, weeks: back.weeks })}
          </DialogDescription>
        </div>
        <Rows back={back} />
        <div className="mt-11 flex justify-center gap-3">
          {back.requests.length > 0 ? (
            <>
              <Button type="button" variant="secondary" onClick={close}>{tCommon("actions.close")}</Button>
              <Button
                type="button"
                onClick={() => {
                  close();
                  router.push("/inbox");
                }}
              >
                {t("moments.back.openInbox")}
              </Button>
            </>
          ) : (
            <Button type="button" onClick={close}>{t("moments.back.gotIt")}</Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
