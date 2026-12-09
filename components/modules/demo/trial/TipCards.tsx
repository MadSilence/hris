"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { ArrowRight01Icon, Calendar03Icon, SparklesIcon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { cn } from "@/lib/cn";
import { HomeRequestTimeOffProvider, useRequestTimeOff } from "@/components/modules/home/components/HomeRequestTimeOff";

const LINK_CLASS =
  "mt-auto inline-flex w-fit items-center gap-1 pt-1 text-label text-accent-text hover:underline focus-visible:outline-none focus-visible:shadow-focus rounded-control";

function TipCard({
  icon,
  title,
  text,
  example,
  link,
  highlighted = false,
}: {
  icon: IconSvgElement;
  title: string;
  text: string;
  example?: string;
  link: ReactNode;
  highlighted?: boolean;
}) {
  return (
    <article
      className={cn(
        "flex min-h-60 flex-col gap-2.5 rounded-card border p-5",
        highlighted ? "border-accent-ring bg-accent-subtle" : "border-divider bg-card",
      )}
    >
      <span
        className={cn(
          "flex size-9 items-center justify-center rounded-popover text-accent-text",
          highlighted ? "bg-card" : "bg-accent-subtle",
        )}
      >
        <Icon icon={icon} />
      </span>
      <h3 className="mt-1 text-body font-semibold text-primary">{title}</h3>
      <p className="text-label font-normal text-tertiary">{text}</p>
      {example && (
        <span className="w-fit rounded-popover border border-divider bg-card px-2.5 py-1.5 text-label font-normal text-secondary">
          {example}
        </span>
      )}
      {link}
    </article>
  );
}

function LinkBody({ children }: { children: ReactNode }) {
  return (
    <>
      {children}
      <Icon icon={ArrowRight01Icon} size="sm" className="size-3.5" />
    </>
  );
}

/** "Book a day off": opens the request window where there is a balance to ask from, or else the calendar. */
function TimeOffLink() {
  const t = useTranslations("demo.trial.tips.timeOff");
  const request = useRequestTimeOff();
  return request ? (
    <button type="button" className={LINK_CLASS} onClick={request}>
      <LinkBody>{t("link")}</LinkBody>
    </button>
  ) : (
    <Link href="/calendar" className={LINK_CLASS}>
      <LinkBody>{t("link")}</LinkBody>
    </Link>
  );
}

/**
 * "Things to try" — the same three for everyone. Ask noddo opens what exists of the assistant: today its chat page,
 * which says it is not available yet.
 */
export function TipCards() {
  const t = useTranslations("demo.trial.tips");
  return (
    <section className="flex flex-col gap-3.5">
      <h2 className="text-account-section text-primary">{t("title")}</h2>
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <TipCard
          highlighted
          icon={SparklesIcon}
          title={t("ask.title")}
          text={t("ask.text")}
          example={t("ask.example")}
          link={
            <Link href="/chat" className={LINK_CLASS}>
              <LinkBody>{t("ask.link")}</LinkBody>
            </Link>
          }
        />
        <HomeRequestTimeOffProvider>
          <TipCard icon={Calendar03Icon} title={t("timeOff.title")} text={t("timeOff.text")} link={<TimeOffLink />} />
        </HomeRequestTimeOffProvider>
        <TipCard
          icon={UserGroupIcon}
          title={t("people.title")}
          text={t("people.text")}
          link={
            <Link href="/organization/people" className={LINK_CLASS}>
              <LinkBody>{t("people.link")}</LinkBody>
            </Link>
          }
        />
      </div>
    </section>
  );
}
