"use client";

import { firstWordOf } from "@/models/user/personName";
import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { PencilEdit02Icon } from "@hugeicons/core-free-icons";
import { Banner } from "@/components/desact/alert";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Skeleton } from "@/components/desact/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { TagChip } from "@/components/ui/TagChip";
import type { HubPage as HubPageModel } from "@/models/hub";
import { agreeToPageAction } from "../actions";
import { HubDocumentView } from "../document";
import { useHubPage, useInvalidateHub } from "../hooks";
import {
  HubBreadcrumbs,
  HubPage,
  HubReadError,
  hubIcon,
  IconTile,
  LoadingBlock,
  PersonAvatar,
  SaveButton,
  useAudienceLabel,
  useHubDates,
} from "../shared";
import { AgreeBar, AGREED_LINE_MS } from "./AgreeBar";
import { unwrapAction } from "@/lib/errors/unwrapAction";

/** The blocks that are new to a reader who agreed to an older version. */
export const changedBlocksFor = (page: Pick<HubPageModel, "agreement" | "versionNo" | "changedBlockIds">): string[] =>
  page.agreement !== null && page.agreement.versionNo < page.versionNo ? page.changedBlockIds : [];

/** The bar is for a must-read page whose current version waits for this reader. */
export const showsAgreeBar = (page: Pick<HubPageModel, "mustRead" | "request" | "preview" | "revisionId">): boolean =>
  page.mustRead && page.request !== null && !page.preview && Boolean(page.revisionId);

/**
 * One page: the page bar (the breadcrumb, Edit page and Save at the page's edges), then the document centred — the
 * title, the owner and date, the body with what changed marked for a reader who agreed to an older version, and the
 * agree bar while the current version waits for them. `preview` is the editor's draft, under a banner.
 */
export const PageContainer: React.FC<{ id: string; preview?: boolean }> = ({ id, preview = false }) => {
  const t = useTranslations("hub");
  const dates = useHubDates();
  const audience = useAudienceLabel();
  const invalidate = useInvalidateHub();
  const query = useHubPage(id, preview);
  const page = query.data;
  // Kept as first read until the reader leaves the page: once they agree, the server answers no changes.
  const [changedBlocks, setChangedBlocks] = React.useState<string[] | null>(null);
  const [agreedNow, setAgreedNow] = React.useState<string | null>(null);
  React.useEffect(() => {
    if (page && changedBlocks === null) setChangedBlocks(changedBlocksFor(page));
  }, [page, changedBlocks]);

  const breadcrumb = (
    <HubBreadcrumbs
      label={t("page.breadcrumb")}
      items={[
        { href: "/hub", label: t("home.title") },
        { href: "/hub/handbook", label: t("handbook.title") },
        ...(page?.sectionName ? [{ href: `/hub/handbook#section-${page.sectionId}`, label: page.sectionName }] : []),
      ]}
    />
  );

  return (
    <HubPage>
      {preview && (
        <Banner className="mb-6" title={t("page.previewBanner")} />
      )}
      {/* What belongs to the whole page sits at its edges; the document sits in the middle. */}
      <div className="flex h-16 shrink-0 items-center gap-4">
        {breadcrumb}
        {page && !preview && (
          <span className="ml-auto flex shrink-0 items-center gap-2">
            {page.canChange && (
              <Button asChild variant="secondary" className="gap-1.5">
                <Link href={`/hub/manage/pages/${page.id}/edit`} className="no-underline">
                  <Icon icon={PencilEdit02Icon} size="sm" />
                  {t("page.edit")}
                </Link>
              </Button>
            )}
            <SaveButton type="PAGE" id={page.id} saved={page.saved} large />
          </span>
        )}
      </div>
      <div className="mx-auto flex w-full max-w-[720px] flex-1 flex-col">
        {query.isLoading ? (
          <LoadingBlock
            className="mt-10"
            skeleton={
              <div className="flex flex-col gap-4">
                <Skeleton className="h-11 w-3/4" />
                <Skeleton className="h-4 w-1/3" />
                {Array.from({ length: 6 }, (_, i) => (
                  <Skeleton key={i} className="h-4 w-full" />
                ))}
              </div>
            }
          />
        ) : query.isError || !page ? (
          <HubReadError error={query.error} back={{ href: "/hub/handbook", label: t("errors.goToHandbook") }} title={t("editor.loadError")} onRetry={() => void query.refetch()} />
        ) : (
          <article className="flex flex-1 flex-col">
            <IconTile icon={hubIcon(page.icon)} color={page.color} size={52} className="mt-10" />
            <h1 className="mt-5 text-hub-doc-title text-primary">{page.title}</h1>
            <div className="mt-4 flex min-w-0 items-center gap-2 border-b border-divider pb-6">
              {page.owner && (
                <Link href={`/organization/people/${page.owner.id}/personal`} className="flex min-w-0 items-center gap-2 text-body text-secondary no-underline hover:text-accent-text">
                  <PersonAvatar person={page.owner} />
                  <span className="truncate">{page.owner.name}</span>
                </Link>
              )}
              {page.owner && (
                <span aria-hidden className="text-body text-disabled">
                  ·
                </span>
              )}
              <span className="shrink-0 text-hub-small text-tertiary tabular-nums">
                {t("page.version", { date: dates.short(page.updatedAt) })}
                {(agreedNow ?? (page.agreement && page.request === null ? page.agreement.agreedAt : null)) &&
                  t("page.youAgreed", { date: dates.short(agreedNow ?? page.agreement?.agreedAt) })}
              </span>
              <span aria-hidden className="text-body text-disabled">
                ·
              </span>
              <span className="shrink-0 text-hub-small whitespace-nowrap text-tertiary">
                {t("page.readTime", { count: Math.max(1, page.readMinutes) })}
              </span>
              <Tooltip>
                <TooltipTrigger asChild>
                  <span className="ml-auto flex max-w-[200px] min-w-0 shrink">
                    <TagChip color="ocean">{audience(page.audienceLabel)}</TagChip>
                  </span>
                </TooltipTrigger>
                <TooltipContent>{audience(page.audienceLabel)}</TooltipContent>
              </Tooltip>
            </div>
            <HubDocumentView
              className="mt-7"
              body={page.body}
              changedBlockIds={changedBlocks ?? []}
              empty={<p className="mt-12 text-body text-tertiary">{t("page.emptyBody")}</p>}
            />
            {showsAgreeBar(page) && page.request && !agreedNow && <div aria-hidden className="h-12 shrink-0" />}
            {showsAgreeBar(page) && page.request && !agreedNow && (
              <AgreeBar
                dueOn={page.request.dueOn}
                overdue={page.request.overdue}
                ownerFirstName={firstWordOf(page.owner?.name) || t("page.owner")}
                onAgree={async () => {
                  const result = unwrapAction(await agreeToPageAction({ pageId: page.id, revisionId: page.revisionId ?? "" }));
                  // The bar shows its own quiet line first; the meta line and the hub's counters follow.
                  setTimeout(() => {
                    setAgreedNow(result.agreedAt);
                    void invalidate();
                  }, AGREED_LINE_MS);
                  return result;
                }}
              />
            )}
          </article>
        )}
      </div>
    </HubPage>
  );
};
