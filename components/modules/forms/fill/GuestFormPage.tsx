"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { ArrowLeftIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { CompanyBand, type GuestBrand } from "@/components/ui/GuestPage";
import { useShortDates } from "@/lib/date";
import type { Answers, FileAnswer, FillForm } from "@/models/forms";
import { FormIconTile, formTint, useFormTitle } from "../shared";
import { FormFill } from "./FormFill";

/**
 * A form answered with no session, on the company's page: the person's name in the band, the form row, the form on its
 * tint, and "Made with noddo" standing on that tint. No draft is kept, and the header picture, read through a session,
 * gives way to the band.
 */
export function GuestFormPage({
  form,
  personName,
  brand,
  back,
  onUpload,
  onSubmit,
  children,
}: {
  form: FillForm;
  personName: string | null;
  brand: GuestBrand;
  /** Where the person came from; absent when the form is all there is. */
  back?: { href: string; label: string };
  onUpload: (file: File) => Promise<FileAnswer>;
  onSubmit: (answers: Answers) => Promise<string | null>;
  /** Under the form. */
  children?: ReactNode;
}) {
  const t = useTranslations("formsFill");
  const formName = useFormTitle();
  const dates = useShortDates();
  return (
    <div className="flex min-h-screen flex-col" style={{ background: formTint(form.look.colour) }}>
      <div className="sm:hidden">
        <CompanyBand brand={brand} trailing={personName} compact />
      </div>
      <div className="hidden sm:block">
        <CompanyBand brand={brand} trailing={personName} />
      </div>
      <header className="flex h-14 shrink-0 items-center gap-3 border-b border-divider bg-page px-3 sm:h-16 sm:px-6">
        {back && (
          <a
            href={back.href}
            aria-label={back.label}
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-control text-tertiary hover:bg-subtle hover:text-primary"
          >
            <Icon icon={ArrowLeftIcon} size="sm" />
          </a>
        )}
        <FormIconTile colour={form.look.colour} icon={form.look.icon} size="sm" />
        <h1 className="min-w-0 truncate text-section-title text-primary">{formName(form.name)}</h1>
        {form.dueOn && (
          <span className="hidden shrink-0 text-label font-normal text-tertiary sm:inline">
            {t("due", { date: dates.date(form.dueOn, { weekday: true }) })}
          </span>
        )}
      </header>
      <main className="flex-1">
        <FormFill form={form} mode="answer" headerImageUrl={() => null} onUpload={onUpload} onSubmit={onSubmit} />
        {children}
      </main>
      <footer className="flex h-11 shrink-0 items-center justify-center gap-[5px] text-hint text-tertiary">
        <span>{t("joiner.madeWith")}</span>
        {/* eslint-disable-next-line @next/next/no-img-element -- the wordmark is an image, never typed */}
        <img src="/email/noddo-wordmark-grey.png" alt="noddo" height={15} className="relative -top-px h-[15px] w-auto" />
      </footer>
    </div>
  );
}
