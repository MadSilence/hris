"use client";

import * as React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Cancel01Icon, Megaphone01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Dialog, DialogClose, DialogContent, DialogTitle } from "@/components/desact/dialog";
import { Icon } from "@/components/desact/icon";
import { NodRing } from "@/components/desact/nod";
import { Skeleton } from "@/components/desact/skeleton";
import { ForbiddenError, NotFoundError } from "@/components/clients/exceptions";
import { ScrollFade } from "@/components/ui/ScrollFade";
import { cn } from "@/lib/cn";
import { postHref } from "@/lib/navigation/postLink";
import { hubFileUrl, type Post } from "@/models/hub";
import { HubDocumentView, isEmptyDoc, parseDoc } from "../document";
import { useHubPost } from "../hooks";
import { HubState, PersonAvatar, SaveButton, useHubDates, useLoadingPhase } from "../shared";

/*
 * One news post, in a dialog over the page one was on (`company-hub-post-dialog`, C1–C3 of the 30 Nov round). It
 * replaced the separate post page.
 *
 * Desktop: 800 wide, radius 20, the level-3 shadow over the Ink scrim; as tall as the post up to the window less 32
 * above and below, then the post scrolls inside with the fade (QA21) while the × stays put. Phone (N8): a bottom sheet
 * from 44 under the top, radius 20 on the top corners, a grab handle; swiping down from the top closes it.
 */

/** What the dialog needs of the route: which post, and how closing returns to the page under it. */
export const PostDialog: React.FC<{ id: string; onClose: () => void }> = ({ id, onClose }) => {
  const t = useTranslations("hub");
  const post = useHubPost(id);
  const scroller = React.useRef<HTMLDivElement>(null);
  const swipeFrom = React.useRef<number | null>(null);
  const hasCover = Boolean(post.data?.coverFileId);

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent
        hideClose
        size="lg"
        aria-describedby={undefined}
        // The Undo of "Saved" lives in a toast outside the dialog: pressing it must not count as a click on the scrim.
        onInteractOutside={(event) => {
          if ((event.target as Element | null)?.closest?.("[data-sonner-toaster]")) event.preventDefault();
        }}
        onTouchStart={(event) => {
          swipeFrom.current = (scroller.current?.scrollTop ?? 0) <= 0 ? event.touches[0]?.clientY ?? null : null;
        }}
        onTouchEnd={(event) => {
          const from = swipeFrom.current;
          swipeFrom.current = null;
          const to = event.changedTouches[0]?.clientY;
          if (from !== null && to !== undefined && to - from > 80) onClose();
        }}
        className={cn(
          "flex max-h-[calc(100dvh-4rem)] flex-col gap-0 overflow-hidden p-0",
          // N8: the sheet — 44 under the top to the bottom, full width, square at the bottom.
          "max-sm:top-11 max-sm:bottom-0 max-sm:left-0 max-sm:max-h-none max-sm:max-w-none max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-b-none",
        )}
      >
        <span
          aria-hidden
          className={cn("absolute top-2 left-1/2 z-10 h-1 w-9 -translate-x-1/2 rounded-pill sm:hidden", hasCover ? "bg-overlay/80" : "bg-field")}
        />
        <PostClose />
        <ScrollFade ref={scroller} className="min-h-0 max-sm:flex-1">
          {post.isLoading ? (
            <PostLoading />
          ) : post.isError || !post.data ? (
            <PostError error={post.error} onRetry={() => void post.refetch()} onClose={onClose} />
          ) : (
            <PostBody post={post.data} />
          )}
        </ScrollFade>
        {!post.data && <DialogTitle className="sr-only">{t("news.title")}</DialogTitle>}
      </DialogContent>
    </Dialog>
  );
};

/** ×: a white circle 36 with a hairline, `cancel-01` 20 secondary, 16 from the top and the right (12 on a phone). */
const PostClose: React.FC = () => {
  const t = useTranslations("common");
  return (
    <DialogClose
      aria-label={t("actions.close")}
      className="absolute top-3 right-3 z-10 inline-flex size-9 items-center justify-center rounded-pill border border-divider bg-overlay text-secondary transition-colors duration-(--duration-hover) hover:bg-mist hover:text-primary sm:top-4 sm:right-4"
    >
      <Icon icon={Cancel01Icon} size="md" />
    </DialogClose>
  );
};

/** N1, N2, N3, N6, N7: the cover or the band, the title with Save, the author row, the text. */
const PostBody: React.FC<{ post: Post }> = ({ post }) => {
  const t = useTranslations("hub");
  const dates = useHubDates();
  const empty = isEmptyDoc(parseDoc(post.body));
  return (
    <article className="flex flex-col">
      {post.coverFileId ? (
        // eslint-disable-next-line @next/next/no-img-element -- a session-bound hub file
        <img src={hubFileUrl(post.coverFileId)} alt={t("news.photo")} className="h-[210px] w-full shrink-0 object-cover sm:h-[340px]" />
      ) : (
        // No image (N2, N6): a 200 band in the tag tint, the post's icon 48 in the tag's ink, bottom-left. Posts carry no
        // icon or colour of their own yet (posts have no type, FIXES Q1): the megaphone on Ocean, as the board draws it.
        <div aria-hidden className="flex h-[200px] shrink-0 items-end bg-tag-ocean-bg px-5 pb-7 text-tag-ocean-text sm:px-10">
          <Icon icon={Megaphone01Icon} size="lg" strokeWidth={1.5} className="size-12" />
        </div>
      )}
      <div className="flex flex-col px-5 pt-6 pb-5 sm:px-10 sm:pt-8 sm:pb-10">
        <div className="flex items-start gap-4">
          <DialogTitle asChild>
            <h1 className="min-w-0 flex-1 font-heading text-hub-sheet-title text-primary [overflow-wrap:anywhere] sm:text-hub-doc-title">
              {post.title}
            </h1>
          </DialogTitle>
          <SaveButton type="POST" id={post.id} saved={post.saved} dialog className="shrink-0 sm:mt-1" />
        </div>
        {/* Avatar 22, 8, the name 14/20 secondary, 8, the job title 12/16, 16, the date "29 Nov" 12/16. */}
        <div className="mt-4 flex min-w-0 items-center gap-2">
          <PersonAvatar person={post.author} />
          <span className="truncate text-body text-secondary">{post.author?.name ?? t("news.someone")}</span>
          {post.author?.jobTitle && <span className="truncate text-hint text-tertiary">{post.author.jobTitle}</span>}
          {post.publishedAt && <span className="ml-2 shrink-0 text-hint text-tertiary tabular-nums">{dates.short(post.publishedAt)}</span>}
        </div>
        {!empty && <HubDocumentView className="mt-6 max-w-[720px] [&_img]:rounded-tint" body={post.body} />}
      </div>
    </article>
  );
};

/** N4: nothing under 0.3 s, the ring in the centre to 2 s, then the post's shape in skeleton. × works throughout. */
const PostLoading: React.FC = () => {
  const phase = useLoadingPhase();
  if (phase === "none") return <div aria-busy="true" className="h-[420px]" />;
  if (phase === "ring")
    return (
      <div aria-busy="true" className="flex h-[420px] items-center justify-center">
        <NodRing />
      </div>
    );
  return (
    <div aria-busy="true" className="flex flex-col">
      <Skeleton className="h-[210px] w-full rounded-none sm:h-[340px]" />
      <div className="flex flex-col px-5 pt-6 pb-5 sm:px-10 sm:pt-8 sm:pb-10">
        <div className="flex items-start gap-4">
          <div className="flex min-w-0 flex-1 flex-col gap-3 pt-2">
            <Skeleton className="h-7 w-[420px] max-w-full" />
            <Skeleton className="h-7 w-[260px] max-w-full" />
          </div>
          <Skeleton className="size-9 shrink-0" />
        </div>
        <div className="mt-4 flex items-center gap-2">
          <Skeleton className="size-[22px] rounded-pill" />
          <Skeleton className="h-3 w-[180px]" />
        </div>
        <div className="mt-7 flex flex-col gap-3.5">
          {["w-[640px]", "w-[600px]", "w-[660px]", "w-[380px]"].map((width) => (
            <Skeleton key={width} className={cn("h-3 max-w-full", width)} />
          ))}
        </div>
      </div>
    </div>
  );
};

/**
 * N5 — the read failed: something-broke M, "We couldn’t load this post", the line, Try again, in a dialog 420 high. A
 * post outside the reader's audience is the product's private page, never the post; one deleted or unpublished, the
 * hub's "This page is gone" — both with Go to home and Go back (which closes the dialog).
 */
const PostError: React.FC<{ error: unknown; onRetry: () => void; onClose: () => void }> = ({ error, onRetry, onClose }) => {
  const t = useTranslations("hub");
  const tc = useTranslations("common");
  const refused = error instanceof ForbiddenError;
  const gone = error instanceof NotFoundError;
  if (refused || gone) {
    return (
      <HubState
        scene={refused ? "policies" : "no-results"}
        size="m"
        titleSize="section"
        title={refused ? t("errors.privateTitle") : t("errors.goneTitle")}
        line={refused ? t("errors.privateLine") : t("errors.goneLine")}
        className="min-h-[420px] px-10 py-10"
        action={
          <div className="flex gap-3">
            <Button asChild>
              <Link href="/dashboard" className="no-underline">
                {tc("actions.goHome")}
              </Link>
            </Button>
            <Button type="button" variant="secondary" onClick={onClose}>
              {tc("actions.goBack")}
            </Button>
          </div>
        }
      />
    );
  }
  return (
    <HubState
      role="alert"
      scene="something-broke"
      size="m"
      titleSize="section"
      title={t("news.postErrorTitle")}
      line={t("news.postErrorLine")}
      className="min-h-[420px] px-10 py-10"
      action={
        <Button type="button" variant="secondary" onClick={onRetry}>
          {tc("actions.retry")}
        </Button>
      }
    />
  );
};

/**
 * The dialog as a route draws it. `over="page"` is the `@modal` slot's copy, caught on a move inside the app: closing
 * goes back, to the page under it at its scroll. `over="news"` is a direct load of `/hub/news/{id}` (a link from an
 * email, a new tab): it lies over the News list, and closing leaves it there.
 *
 * Either copy draws only while the address is still this post's: a parallel slot keeps its last page when the app
 * moves on to an address it has no page for, and a link from inside the post (or the search) leaves it behind.
 */
export const PostDialogRoute: React.FC<{ id: string; over: "page" | "news" }> = ({ id, over }) => {
  const pathname = usePathname();
  const router = useRouter();
  const close = React.useCallback(() => (over === "page" ? router.back() : router.replace("/hub/news", { scroll: false })), [over, router]);
  if (pathname.replace(/\/$/, "") !== postHref(id)) return null;
  return <PostDialog id={id} onClose={close} />;
};
