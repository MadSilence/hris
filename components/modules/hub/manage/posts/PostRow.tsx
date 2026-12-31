"use client";

import { isoToday, momentDay } from "@/lib/date";
import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  Cancel01Icon,
  Copy01Icon,
  Delete02Icon,
  PencilEdit02Icon,
  PinIcon,
  PinOffIcon,
  SentIcon,
  UnavailableIcon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { RowAction, RowActionDestructive, RowActionsMenu } from "@/components/ui/RowActionsMenu";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import { showUndoToast } from "@/lib/feedback/undoToast";
import { messageForError } from "@/lib/errors/errorMessages";
import { showError, showSuccess } from "@/lib/errors/errorToast";
import type { ActionResult } from "@/lib/errors/withActionError";
import type { ManagePostRow } from "@/models/hub";
import {
  cancelHubPostScheduleAction,
  deleteHubPostAction,
  duplicateHubPostAction,
  pinHubPostAction,
  publishHubPostAction,
  scheduleHubPostAction,
  unpinHubPostAction,
} from "../../actions";
import { useInvalidateHub } from "../../hooks";
import { PostTile, TruncatedTitle, useHubDates, useRowAudience } from "../../shared";
import { unwrapAction } from "@/lib/errors/unwrapAction";

/** A post's status as a pill: Published, Scheduled (with its date and time on the manage page, the word alone on the news row) or Draft. */
export const PostStatusPill: React.FC<{ post: Pick<ManagePostRow, "status" | "publishAt">; withTime?: boolean }> = ({ post, withTime = true }) => {
  const t = useTranslations("hub");
  const dates = useHubDates();
  if (post.status === "PUBLISHED") return <StatusBadge status="approved" label={t("manage.status.published")} />;
  if (post.status === "SCHEDULED")
    return (
      <StatusBadge
        status="scheduled"
        label={
          withTime && post.publishAt
            ? t("manage.status.scheduledAt", { date: dates.short(post.publishAt), time: dates.time(post.publishAt) })
            : t("manage.status.scheduled")
        }
      />
    );
  return <StatusBadge status="draft" label={t("manage.status.draft")} />;
};

/**
 * The row menu's acts. Going out and coming back are held on the server: a post's readers are told when it goes out, so
 * Undo must come before that. Pin and a canceled schedule tell nobody and are put back. Duplicate and Delete confirm
 * first, and throw a refusal for their dialog.
 */
export const usePostActions = () => {
  const t = useTranslations("hub");
  const router = useRouter();
  const invalidate = useInvalidateHub();

  const run = async <T,>(action: () => Promise<ActionResult<T>>): Promise<T> => {
    const data = unwrapAction(await action());
    void invalidate();
    return data;
  };

  const act = async <T,>(action: () => Promise<ActionResult<T>>): Promise<{ ok: true; data: T } | { ok: false }> => {
    try {
      return { ok: true, data: await run(action) };
    } catch (error) {
      showError(error);
      return { ok: false };
    }
  };

  const withUndo = async (message: string, run: () => Promise<ActionResult<unknown>>, undo: () => Promise<ActionResult<unknown>>) => {
    const done = await act(run);
    if (done.ok) showUndoToast({ message, onUndo: () => act(undo) });
  };

  const hold = (kind: "HUB_POST_PUBLISH" | "HUB_POST_UNPUBLISH", post: ManagePostRow, message: string) =>
    holdWithUndo({ kind, targetId: post.id, message, invalidate });

  return {
    pin: async (post: ManagePostRow) => {
      const done = await act(() => pinHubPostAction(post.id));
      if (!done.ok) return;
      const before = done.data?.replacedPostId;
      // Pinning the earlier one again takes the pin off this one.
      showUndoToast({
        message: t("manage.toasts.pinned"),
        onUndo: async () => {
          await (before ? act(() => pinHubPostAction(before)) : act(() => unpinHubPostAction(post.id)));
        },
      });
    },
    unpin: (post: ManagePostRow) => withUndo(t("manage.toasts.unpinned"), () => unpinHubPostAction(post.id), () => pinHubPostAction(post.id)),
    unpublish: (post: ManagePostRow) => hold("HUB_POST_UNPUBLISH", post, t("manage.toasts.unpublished")),
    publishNow: (post: ManagePostRow) => hold("HUB_POST_PUBLISH", post, t("manage.toasts.published")),
    cancelSchedule: (post: ManagePostRow) =>
      withUndo(
        t("manage.toasts.scheduleCancelled"),
        () => cancelHubPostScheduleAction(post.id),
        () => (post.publishAt ? scheduleHubPostAction({ id: post.id, publishAt: post.publishAt }) : publishHubPostAction(post.id)),
      ),
    duplicate: async (post: ManagePostRow) => {
      const created = await run(() => duplicateHubPostAction(post.id));
      router.push(`/hub/manage/posts?edit=${created.id}`);
    },
    remove: async (post: ManagePostRow) => {
      await run(() => deleteHubPostAction(post.id));
      showSuccess(t("manage.toasts.movedToTrash", { title: post.title || t("manage.untitled") }));
    },
  };
};

export const PostRowMenu: React.FC<{ post: ManagePostRow; onEdit: () => void }> = ({ post, onEdit }) => {
  const t = useTranslations("hub");
  const actions = usePostActions();
  // Their own posts, or anybody's for who manages the news. A copy is always the reader's own.
  const { canChange } = post;
  const [confirm, setConfirm] = React.useState<"duplicate" | "delete" | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [refusal, setRefusal] = React.useState<string | null>(null);

  const close = () => {
    setConfirm(null);
    setRefusal(null);
  };

  const run = async () => {
    setBusy(true);
    setRefusal(null);
    try {
      if (confirm === "duplicate") await actions.duplicate(post);
      if (confirm === "delete") await actions.remove(post);
      close();
    } catch (error) {
      setRefusal(messageForError(error));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <span className="flex shrink-0 [&_button>svg]:size-5">
      <RowActionsMenu label={t("manage.postMenu", { title: post.title || t("manage.untitled") })} stopPropagation>
        {canChange && (
          <RowAction icon={<Icon icon={PencilEdit02Icon} size="sm" />} onClick={onEdit}>
            {t("manage.menu.edit")}
          </RowAction>
        )}
        {!canChange ? null : post.pinned ? (
          <RowAction icon={<Icon icon={PinOffIcon} size="sm" />} onClick={() => void actions.unpin(post)}>
            {t("manage.menu.unpin")}
          </RowAction>
        ) : (
          <RowAction icon={<Icon icon={PinIcon} size="sm" />} onClick={() => void actions.pin(post)}>
            {t("manage.menu.pin")}
          </RowAction>
        )}
        <RowAction icon={<Icon icon={Copy01Icon} size="sm" />} onClick={() => setConfirm("duplicate")}>
          {t("manage.menu.duplicate")}
        </RowAction>
        {canChange && post.status === "PUBLISHED" && (
          <RowAction icon={<Icon icon={UnavailableIcon} size="sm" />} onClick={() => void actions.unpublish(post)}>
            {t("manage.menu.unpublish")}
          </RowAction>
        )}
        {canChange && post.status === "SCHEDULED" && (
          <>
            <RowAction icon={<Icon icon={SentIcon} size="sm" />} onClick={() => void actions.publishNow(post)}>
              {t("manage.menu.publishNow")}
            </RowAction>
            <RowAction icon={<Icon icon={Cancel01Icon} size="sm" />} onClick={() => void actions.cancelSchedule(post)}>
              {t("manage.menu.cancelSchedule")}
            </RowAction>
          </>
        )}
        {canChange && (
          <RowActionDestructive icon={<Icon icon={Delete02Icon} size="sm" />} onClick={() => setConfirm("delete")}>
            {t("manage.menu.delete")}
          </RowActionDestructive>
        )}
      </RowActionsMenu>
      </span>
      {/* React carries a click out of a portal to the component's parents: without this, answering the confirmation
          inside the row also opened the post's editor. */}
      <span className="contents" onClick={(e) => e.stopPropagation()}>
      <ConfirmActionModal
        isOpen={confirm !== null}
        title={confirm === "duplicate" ? t("manage.confirm.duplicateTitle", { title: post.title || t("manage.untitled") }) : t("manage.confirm.deleteTitle", { title: post.title || t("manage.untitled") })}
        description={confirm === "duplicate" ? t("manage.confirm.duplicateLine") : <>{t("manage.confirm.deleteLine")}{" "}{t("manage.confirm.deleteTrash")}</>}
        confirmLabel={confirm === "duplicate" ? t("manage.menu.duplicate") : t("manage.confirm.deletePost")}
        destructive={confirm === "delete"}
        isLoading={busy}
        errorMessage={refusal}
        onConfirmAction={run}
        onCancelAction={close}
      />
      </span>
    </>
  );
};

/** A post on Manage hub (also as `NewsRow`). The row opens the post in the editor. */
export const ManagePostRowView: React.FC<{ post: ManagePostRow; onEdit: (id: string) => void; compact?: boolean }> = ({ post, onEdit, compact = false }) => {
  const t = useTranslations("hub");
  const router = useRouter();
  const audience = useRowAudience();
  const dates = useHubDates();
  const today = isoToday();
  const when = post.publishedAt ?? post.createdAt;
  // Somebody else's post opens to be read, once it is out.
  const open = post.canChange ? () => onEdit(post.id) : post.status === "PUBLISHED" ? () => router.push(`/hub/news/${post.id}`) : undefined;
  const date = when && momentDay(when) === today ? t("manage.today") : dates.short(when);
  const meta = compact
    ? post.status === "DRAFT"
      ? t("manage.meta.onlyYou")
      : post.status === "SCHEDULED"
        ? t("manage.meta.goesOut", { audience: audience(post.audienceLabel), date: dates.short(post.publishAt) })
        : post.pinned
          ? t("manage.meta.pinned", { audience: audience(post.audienceLabel) })
          : audience(post.audienceLabel)
    : post.status === "DRAFT"
      ? t("manage.meta.authorOnlyYou", { author: post.author?.name ?? "" })
      : t(post.pinned ? "manage.meta.authorPinned" : "manage.meta.author", { author: post.author?.name ?? "", audience: audience(post.audienceLabel) });
  return (
    <li
      data-row={post.id}
      className={cn(
        "group relative flex items-center border-t border-divider first:border-t-0",
        compact ? "gap-3.5 py-3" : "gap-4 py-3.5",
        open && "cursor-pointer",
      )}
      onClick={open}
    >
      <PostTile coverFileId={post.coverFileId} size={40} alt={t("news.photo")} />
      <div className={cn("flex min-w-0 flex-1 flex-col", compact && "gap-0.5")}>
        <button type="button" className={cn("flex min-w-0 text-left text-primary group-hover:text-accent-text", compact ? "text-body font-medium" : "text-card-title font-medium")} onClick={open}>
          <TruncatedTitle title={post.title || t("manage.untitled")} />
        </button>
        <span className={cn("truncate text-tertiary", compact ? "text-hint" : "text-label font-normal")}>{meta}</span>
      </div>
      {compact ? (
        <PostStatusPill post={post} withTime={false} />
      ) : (
        <PostStatusPill post={post} />
      )}
      {!compact && <span className="w-18 shrink-0 text-right text-label font-normal text-tertiary tabular-nums">{date}</span>}
      {!compact && <PostRowMenu post={post} onEdit={() => onEdit(post.id)} />}
    </li>
  );
};
