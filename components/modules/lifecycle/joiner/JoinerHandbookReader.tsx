"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ArrowLeft01Icon, FileVerifiedIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { FormError } from "@/components/feedback/FormError";
import { HubDocumentView, HubImageSource, type HubImageRenderer } from "@/components/modules/hub/document";
import { useShortDates } from "@/lib/date";
import type { HandbookPageView, JoinerTask } from "@/models/lifecycle";
import { PillButton } from "./JoinerShell";
import type { JoinerLinkSource } from "./joinerSource";

/** An image of the page, fetched through the link's own route and shown from memory. */
const SourcedImage: React.FC<{ source: JoinerLinkSource; pageId: string; fileId: string; alt: string; title?: string }> = ({
  source, pageId, fileId, alt, title,
}) => {
  const [src, setSrc] = React.useState<string | null>(null);
  React.useEffect(() => {
    let url: string | null = null;
    let live = true;
    source.handbookImage(pageId, fileId).then(
      (blob) => {
        if (!live) return;
        url = URL.createObjectURL(blob);
        setSrc(url);
      },
      () => undefined,
    );
    return () => {
      live = false;
      if (url) URL.revokeObjectURL(url);
    };
  }, [source, pageId, fileId]);
  // eslint-disable-next-line @next/next/no-img-element -- bytes read through the token, not an optimisable asset
  return src ? <img src={src} alt={alt} title={title} className="max-w-full rounded-card" /> : null;
};

/**
 * A handbook page an acknowledgement names, read in full on the link page: back to the tasks, the page, and the agree
 * bar at the foot. Agreeing completes the task — it is not a handbook agreement. HR's preview reads it without the bar's
 * button.
 */
export const JoinerHandbookReader: React.FC<{
  task: JoinerTask;
  page: HandbookPageView;
  companyName: string | null;
  source: JoinerLinkSource;
  onBack: () => void;
  /** Absent in the preview. Answers with an error to show, or null once agreed. */
  onAgree: (() => Promise<string | null>) | null;
}> = ({ task, page, companyName, source, onBack, onAgree }) => {
  const t = useTranslations("joiner");
  const dates = useShortDates();
  const [error, setError] = React.useState<string | null>(null);
  const busy = React.useRef(false);
  const images = React.useCallback<HubImageRenderer>(
    ({ fileId, alt, title }) => <SourcedImage source={source} pageId={page.id} fileId={fileId} alt={alt} title={title} />,
    [page.id, source],
  );
  const agree = async () => {
    if (!onAgree || busy.current) return;
    busy.current = true;
    setError(null);
    try {
      setError(await onAgree());
    } finally {
      busy.current = false;
    }
  };

  // Braces, not an arrow's value: Chrome's scrollTo now returns a promise, and React would call it as the cleanup.
  React.useEffect(() => {
    window.scrollTo({ top: 0 });
  }, []);

  return (
    <article className="mx-auto flex w-full max-w-[760px] flex-1 flex-col pt-8 sm:pt-12">
      <button type="button" onClick={onBack} className="inline-flex items-center gap-2 self-start font-heading text-card-title text-accent-text hover:underline">
        <Icon icon={ArrowLeft01Icon} className="size-4.5" />
        {t("reader.back")}
      </button>
      <header className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2">
        <span className="flex size-16 shrink-0 items-center justify-center rounded-joiner-icon bg-accent-subtle text-accent-text">
          <Icon icon={FileVerifiedIcon} className="size-7.5" />
        </span>
        <h1 className="min-w-0 font-heading text-hub-sheet-title text-primary sm:text-joiner-read-title">{page.title}</h1>
        <span className="text-status-line text-tertiary">{t("window.readMinutes", { minutes: page.readMinutes })}</span>
      </header>
      <HubImageSource.Provider value={images}>
        <HubDocumentView
          body={page.body}
          className="mt-10 text-joiner-reading [&_h2]:font-heading [&_h2]:text-hub-heading [&_h3]:font-heading [&_h3]:text-hub-heading [&_h4]:font-heading"
        />
      </HubImageSource.Provider>
      <div className="sticky bottom-4 z-20 mt-auto pt-10">
        <FormError message={error} className="mb-3" />
        <div className="flex items-center gap-5 rounded-widget border border-divider bg-card py-5 pr-5 pl-7 shadow-ai-box">
          <div className="flex min-w-0 flex-1 flex-col">
            <b className="font-heading text-joiner-tile text-primary">
              {task.dueDate ? t("reader.agreeBy", { date: dates.date(task.dueDate, { weekday: true }) }) : t("reader.agreeNoDate")}
            </b>
            <span className="text-body text-tertiary">
              {companyName ? t("reader.willSee", { company: companyName }) : t("reader.willSeeNoCompany")}
            </span>
          </div>
          {onAgree && <PillButton onClick={() => void agree()}>{t("action.agree")}</PillButton>}
        </div>
      </div>
    </article>
  );
};
