"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { ArrowLeftIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { ActionStatus } from "@/components/models/ActionStatus";
import { FormFill } from "@/components/modules/forms/fill";
import { FormIconTile, formTint } from "@/components/modules/forms/shared";
import { CompanyBand, type GuestBrand } from "@/components/ui/GuestPage";
import { useShortDates } from "@/lib/date";
import type { FileAnswer } from "@/models/forms";
import type { JoinerForm } from "@/models/lifecycle";
import { preboardingAnswerAction, preboardingFormFileAction } from "@/components/modules/lifecycle/actions/preboardingActions";

/**
 * One of a new joiner's forms, on the company's page: their name in the band, the form row with the way back to their
 * tasks, the form on its tint, and "Made with noddo" standing on that tint. No draft is kept — there is no session —
 * and the header picture, read through one, gives way to the band.
 */
export function JoinerFormPage({
  token,
  taskId,
  joiner,
  brand,
}: {
  token: string;
  taskId: string;
  joiner: JoinerForm;
  brand: GuestBrand;
}) {
  const t = useTranslations("formsFill");
  const tLifecycle = useTranslations("lifecycle");
  const dates = useShortDates();
  const { form } = joiner;
  const back = `/preboarding?token=${encodeURIComponent(token)}`;
  // The last task done ends the preboarding and its link: there is no tasks page left to go back to.
  const [allDone, setAllDone] = useState(false);

  const upload = async (file: File): Promise<FileAnswer> => {
    const body = new FormData();
    body.set("token", token);
    body.set("taskId", taskId);
    body.set("file", file);
    const res = await preboardingFormFileAction(body);
    if (res.status === ActionStatus.SUCCESS && res.data) return res.data;
    throw new Error(res.errorMessage ?? tLifecycle("shared.answersNotSent"));
  };

  const submit = async (answers: Record<string, unknown>) => {
    const res = await preboardingAnswerAction({ token, taskId, answers });
    if (res.status !== ActionStatus.SUCCESS) return res.errorMessage ?? tLifecycle("shared.answersNotSent");
    if (res.data && res.data.tasks.every((task) => task.status !== "OPEN")) setAllDone(true);
    return null;
  };

  return (
    <div className="flex min-h-screen flex-col" style={{ background: formTint(form.look.colour) }}>
      <div className="sm:hidden">
        <CompanyBand brand={brand} trailing={joiner.personName} compact />
      </div>
      <div className="hidden sm:block">
        <CompanyBand brand={brand} trailing={joiner.personName} />
      </div>
      <header className="flex h-14 shrink-0 items-center gap-3 border-b border-divider bg-page px-3 sm:h-16 sm:px-6">
        {!allDone && (
          <a
            href={back}
            aria-label={t("joiner.back")}
            className="inline-flex size-8 shrink-0 items-center justify-center rounded-control text-tertiary hover:bg-subtle hover:text-primary"
          >
            <Icon icon={ArrowLeftIcon} size="sm" />
          </a>
        )}
        <FormIconTile colour={form.look.colour} icon={form.look.icon} size="sm" />
        <h1 className="min-w-0 truncate text-section-title text-primary">{form.name}</h1>
        {form.dueOn && (
          <span className="hidden shrink-0 text-label font-normal text-tertiary sm:inline">
            {t("due", { date: dates.date(form.dueOn, { weekday: true }) })}
          </span>
        )}
      </header>
      <main className="flex-1">
        <FormFill form={form} mode="answer" headerImageUrl={() => null} onUpload={upload} onSubmit={submit} />
        {allDone && <p className="pb-8 text-center text-body text-secondary">{tLifecycle("preboarding.allDone")}</p>}
      </main>
      <footer className="flex h-11 shrink-0 items-center justify-center gap-[5px] text-hint text-tertiary">
        <span>{t("joiner.madeWith")}</span>
        {/* eslint-disable-next-line @next/next/no-img-element -- the wordmark is an image, never typed */}
        <img src="/email/noddo-wordmark-grey.png" alt="noddo" height={15} className="relative -top-px h-[15px] w-auto" />
      </footer>
    </div>
  );
}
