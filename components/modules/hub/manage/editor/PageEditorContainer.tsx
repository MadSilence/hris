"use client";

import { isSavedElsewhere } from "@/lib/errors/savedElsewhere";
import { errorCodes } from "@/lib/errors/codes";
import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { Alert02Icon, ArrowDown01Icon, Folder01Icon, PencilEdit02Icon, Tick02Icon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { InlineAlert } from "@/components/desact/alert";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { Icon } from "@/components/desact/icon";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/desact/popover";
import { Skeleton } from "@/components/desact/skeleton";
import { Switch } from "@/components/desact/switch";
import { DatePicker } from "@/components/ui/DatePicker";
import { isoToday } from "@/lib/date";
import { openPendingTab } from "@/lib/navigation/pendingTab";
import { savingKeys } from "@/lib/editorRead";
import { TAG_CLASSES, toTagColor } from "@/lib/theme/tags";
import { cn } from "@/lib/cn";
import type { DraftWrite, HubAudience, PageEdit } from "@/models/hub";
import { discardHubPageDraftAction, saveHubPageDraftAction, updateHubPagePropsAction } from "../../actions";
import { explain } from "@/lib/feedback/explainToast";
import { saveOnItsWay } from "@/lib/feedback/savesOnTheirWay";
import { holdWithUndo } from "@/lib/feedback/holdWithUndo";
import { showError } from "@/lib/errors/errorToast";
import { PageBodyEditor } from "../../document";
import { hubQueryKeys, useAudienceResolve, useInvalidateHub, usePageEdit, usePageTree } from "../../hooks";
import { HubReadError, hubIcon, IconTile, LoadingBlock, PersonAvatar, useAudienceLabel, useHubDates } from "../../shared";
import { AudienceDialog, HubPeopleField } from "../audience";
import { IconColorPicker } from "../IconColorPicker";
import { buildPublishRequest } from "./publishRequest";
import BackLink from "@/components/layout/BackLink";
import { ActionError } from "@/lib/errors/ActionError";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { useHint } from "@/components/modules/hints";

/** The editor's text, saved as the draft on every pause (1 s). */
type Draft = { title: string; icon: string | null; color: string | null; body: string; mustRead: boolean; agreeBy: string | null };

export type SaveState = "saved" | "saving" | "error" | "conflict";

/** The draft saves this long after the author's last change. */
export const AUTOSAVE_MS = 1000;
/** A failed save retries this often until it works. */
export const RETRY_MS = 10_000;

const draftOf = (page: PageEdit): Draft => ({
  title: page.title,
  icon: page.icon,
  color: page.color,
  body: page.body,
  mustRead: page.mustRead,
  agreeBy: page.agreeBy,
});

/**
 * The draft's autosave: every change waits a pause, then goes up with the version it was based on. A newer version
 * elsewhere (HB00009) stops it — the author is told to reload rather than overwrite. Any other failure retries.
 * `flush` answers why the author's words are not on the server, or null when they are.
 */
const useAutosave = (id: string, initialVersion: number, onSaved: (savedAt: string) => void) => {
  const [state, setState] = React.useState<SaveState>("saved");
  const version = React.useRef(initialVersion);
  const pending = React.useRef<Draft | null>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const inflight = React.useRef<Promise<void> | null>(null);
  const stopped = React.useRef<ActionError | null>(null);
  const onSavedRef = React.useRef(onSaved);
  onSavedRef.current = onSaved;

  const flushNow = React.useCallback(async (): Promise<unknown> => {
    if (timer.current) {
      clearTimeout(timer.current);
      timer.current = null;
    }
    while (inflight.current) await inflight.current;
    const draft = pending.current;
    if (stopped.current || !draft) return stopped.current;
    let failure: unknown = null;
    pending.current = null;
    setState("saving");
    const write: DraftWrite = { ...draft, expectedVersion: version.current };
    inflight.current = (async () => {
      try {
        const saved = unwrapAction(await saveHubPageDraftAction({ id, write }));
        version.current = saved.version;
        setState(pending.current ? "saving" : "saved");
        onSavedRef.current(saved.savedAt);
      } catch (error) {
        failure = error;
        if (error instanceof ActionError && error.code === errorCodes.hub.HUB_DRAFT_CONFLICT) {
          stopped.current = error;
          setState("conflict");
          return;
        }
        pending.current = pending.current ?? draft;
        setState("error");
        timer.current = setTimeout(() => void flushRef.current(), RETRY_MS);
      } finally {
        inflight.current = null;
      }
    })();
    await inflight.current;
    if (pending.current && !timer.current && !stopped.current) timer.current = setTimeout(() => void flushRef.current(), AUTOSAVE_MS);
    return failure;
  }, [id]);
  const flush = React.useCallback(() => saveOnItsWay(savingKeys.hubPage(id), flushNow()), [id, flushNow]);
  const flushRef = React.useRef(flush);
  flushRef.current = flush;

  const schedule = React.useCallback(
    (draft: Draft) => {
      if (stopped.current) return;
      pending.current = draft;
      setState((s) => (s === "error" ? s : "saving"));
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => void flush(), AUTOSAVE_MS);
    },
    [flush],
  );

  React.useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
      // Leaving the page: whatever is still waiting goes up now.
      if (pending.current && !stopped.current) void flush();
    },
    [flush],
  );

  return { state, schedule, flush };
};

const PropertyRow: React.FC<{ label: string; children: React.ReactNode; htmlFor?: string; className?: string }> = ({
  label,
  children,
  htmlFor,
  className,
}) => (
  <div className={cn("grid min-h-9 grid-cols-[150px_minmax(0,1fr)] items-center gap-2", className)}>
    <label htmlFor={htmlFor} className="text-hint text-tertiary">
      {label}
    </label>
    <div className="min-w-0">{children}</div>
  </div>
);

const Editor: React.FC<{
  page: PageEdit;
  onDiscarded: () => Promise<void>;
  /** The page as the server has it now, without starting the editor again. */
  onReread: () => Promise<PageEdit | undefined>;
}> = ({ page, onDiscarded, onReread }) => {
  const t = useTranslations("hub");
  const router = useRouter();
  const dates = useHubDates();
  const audienceLabel = useAudienceLabel();
  const queryClient = useQueryClient();
  const invalidate = useInvalidateHub();
  const tree = usePageTree();
  const [draft, setDraft] = React.useState<Draft>(() => draftOf(page));
  const [savedAt, setSavedAt] = React.useState<string | null>(page.savedAt);
  const [unpublished, setUnpublished] = React.useState(page.unpublishedChanges || page.status !== "PUBLISHED");
  const [props, setProps] = React.useState({
    sectionId: page.sectionId,
    sectionName: page.sectionName,
    owner: page.owner,
    audience: page.audience,
    audienceLabel: page.audienceLabel,
  });
  const [audienceOpen, setAudienceOpen] = React.useState(false);
  const [discardOpen, setDiscardOpen] = React.useState(false);
  const [discarding, setDiscarding] = React.useState(false);
  const [everPublished, setEverPublished] = React.useState(page.status === "PUBLISHED" || page.versionNo > 0);
  const autosave = useAutosave(page.id, page.version, (at) => setSavedAt(at));

  const mustReadHint = useHint("must-read", !draft.mustRead);

  const draftRef = React.useRef(draft);
  const change = (next: Partial<Draft>) => {
    const merged = { ...draftRef.current, ...next };
    draftRef.current = merged;
    setDraft(merged);
    autosave.schedule(merged);
    setUnpublished(true);
  };

  // One at a time: each save answers the version the next one sends, so two quick picks never refuse each other.
  const propsVersion = React.useRef(page.propsVersion);
  const propsQueue = React.useRef<Promise<void>>(Promise.resolve());
  const saveProps = (write: { sectionId?: string | null; ownerUserId?: string | null; audience?: HubAudience | null }) => {
    const send = async () => {
      const saved = unwrapAction(
        await saveOnItsWay(
          savingKeys.hubPage(page.id),
          updateHubPagePropsAction({
            id: page.id,
            write: {
              sectionId: write.sectionId ?? null,
              ownerUserId: write.ownerUserId ?? null,
              audience: write.audience ?? null,
              version: propsVersion.current,
            },
          }),
        ),
      );
      propsVersion.current = saved.propsVersion;
      void queryClient.invalidateQueries({ queryKey: hubQueryKeys.tree });
    };
    propsQueue.current = propsQueue.current.then(async () => {
      try {
        try {
          await send();
        } catch (error) {
          const now = isSavedElsewhere(error) ? await onReread().catch(() => undefined) : undefined;
          if (!now) throw error;
          // Somebody else saved the page first: theirs come in beside this pick, and the pick is saved over them.
          propsVersion.current = now.propsVersion;
          setProps((mine) => ({
            sectionId: write.sectionId ? mine.sectionId : now.sectionId,
            sectionName: write.sectionId ? mine.sectionName : now.sectionName,
            owner: write.ownerUserId ? mine.owner : now.owner,
            audience: write.audience ? mine.audience : now.audience,
            audienceLabel: write.audience ? mine.audienceLabel : now.audienceLabel,
          }));
          await send();
          explain(t("editor.keptOverTheirs"));
        }
      } catch (error) {
        showError(error);
        // Not saved: the rows go back to what the server holds. The text being written is not touched.
        const now = await onReread().catch(() => undefined);
        if (!now) return;
        propsVersion.current = now.propsVersion;
        setProps({
          sectionId: now.sectionId,
          sectionName: now.sectionName,
          owner: now.owner,
          audience: now.audience,
          audienceLabel: now.audienceLabel,
        });
      }
    });
    return propsQueue.current;
  };

  /** A conflict has its own alert on the page. */
  const sayNotSaved = (failure: unknown) => {
    if (!(failure instanceof ActionError && failure.code === errorCodes.hub.HUB_DRAFT_CONFLICT)) showError(failure);
  };

  // One click: publishing keeps every agreement; asking everyone again is its own action, on Who agreed.
  const publish = async () => {
    const failure = await autosave.flush();
    if (failure) {
      // The server would publish an older draft.
      sayNotSaved(failure);
      return;
    }
    const before = { everPublished, unpublished };
    const request = buildPublishRequest({ firstPublish: !everPublished, mustRead: draft.mustRead, draftAgreeBy: draft.agreeBy });
    // Held on the server and written when the toast goes: Undo of a first publish leaves the page a draft.
    const held = await holdWithUndo({
      kind: "HUB_PAGE_PUBLISH",
      targetId: page.id,
      payload: request,
      message: t("editor.pagePublished"),
      invalidate,
      action: { label: t("editor.viewPage"), onClick: () => router.push(`/hub/handbook/${page.id}`) },
      onUndone: () => {
        setEverPublished(before.everPublished);
        setUnpublished(before.unpublished);
      },
      // Refused at its moment, or words typed since: what is published is the server's to say.
      onSettled: () =>
        void onReread().then((now) => {
          if (!now) return;
          setEverPublished(now.status === "PUBLISHED" || now.versionNo > 0);
          setUnpublished((typed) => (now.status !== "PUBLISHED" ? true : typed && now.unpublishedChanges));
        }),
    });
    if (!held) return;
    setEverPublished(true);
    setUnpublished(false);
  };

  const discard = async () => {
    setDiscarding(true);
    try {
      await autosave.flush();
      unwrapAction(await discardHubPageDraftAction(page.id));
      setDiscardOpen(false);
      await onDiscarded();
    } catch (error) {
      setDiscardOpen(false);
      showError(error);
    } finally {
      setDiscarding(false);
    }
  };

  const agreement = React.useMemo(() => {
    for (const section of tree.data?.sections ?? []) {
      const found = section.pages.find((p) => p.id === page.id);
      if (found) return { agreed: found.agreed, needed: found.needed };
    }
    return null;
  }, [tree.data, page.id]);

  const openPreview = async () => {
    const tab = openPendingTab();
    const failure = await autosave.flush();
    if (failure) {
      tab.close();
      sayNotSaved(failure);
      return;
    }
    tab.go(`/hub/handbook/${page.id}?preview=1`);
  };

  const sections = tree.data?.sections ?? [];
  const [sectionOpen, setSectionOpen] = React.useState(false);
  const [ownerOpen, setOwnerOpen] = React.useState(false);
  // A newly picked owner arrives as an id; the name comes from the audience resolver, as one person.
  const ownerResolve = useAudienceResolve(
    { mode: "PEOPLE", filters: [], userIds: props.owner ? [props.owner.id] : [], roleIds: [] },
    "",
    Boolean(props.owner && !props.owner.name),
  );
  const owner = props.owner?.name ? props.owner : (ownerResolve.data?.people.find((p) => p.id === props.owner?.id) ?? props.owner);

  return (
    <div className="-mt-2 flex flex-col">
      <div className="sticky top-0 z-20 flex h-9 items-center gap-1.5 bg-page">
        <BackLink parent={{ href: "/hub/handbook", label: t("handbook.title") }} />
        <span className="ml-auto flex items-center gap-3">
          {autosave.state === "saving" ? (
            <span className="text-hint text-tertiary">{t("editor.saving")}</span>
          ) : autosave.state === "error" ? (
            <span role="alert" className="inline-flex items-center gap-1 text-hint text-danger-text">
              <Icon icon={Alert02Icon} size="sm" />
              {t("editor.notSaved")}
            </span>
          ) : everPublished && !unpublished ? (
            <span className="text-hub-small text-tertiary">{t("editor.publishedTo", { audience: audienceLabel(props.audienceLabel) })}</span>
          ) : savedAt ? (
            <span className="text-hint text-tertiary">{t("editor.savedAt", { time: dates.time(savedAt) })}</span>
          ) : null}
          {unpublished && everPublished && (
            <span className="inline-flex h-6 items-center gap-1 rounded-pill bg-status-inactive-bg px-2 text-hint font-semibold text-status-inactive-text">
              <Icon icon={PencilEdit02Icon} size="sm" className="size-3.5" />
              {t("editor.unpublishedChanges")}
            </span>
          )}
          <Button type="button" variant="secondary" onClick={() => void openPreview()}>
            {t("editor.preview")}
          </Button>
          {unpublished && everPublished && autosave.state !== "conflict" && (
            <Button type="button" variant="secondary" onClick={() => setDiscardOpen(true)}>
              {t("editor.discard")}
            </Button>
          )}
          {/* No Publish until the draft differs from what readers see; a conflict offers Reload in its alert instead. */}
          {unpublished && autosave.state !== "conflict" && (
            <Button type="button" onClick={() => void publish()}>
              {everPublished ? t("editor.publishChanges") : t("editor.publish")}
            </Button>
          )}
        </span>
      </div>

      <div className="mx-auto mt-6 flex w-full max-w-[760px] flex-col">
        {autosave.state === "conflict" && (
          <InlineAlert
            tone="declined"
            className="mb-6"
            title={t("editor.conflict")}
            action={
              <Button type="button" variant="secondary" size="sm" onClick={() => window.location.reload()}>
                {t("editor.reload")}
              </Button>
            }
          />
        )}

        <Popover>
          <PopoverTrigger asChild>
            <button type="button" aria-label={t("editor.changeIcon")} className="w-fit rounded-card">
              <IconTile icon={hubIcon(draft.icon)} color={draft.color} size={56} />
            </button>
          </PopoverTrigger>
          <PopoverContent align="start" className="w-auto p-4">
            <IconColorPicker icon={draft.icon} color={draft.color} onChange={(next) => change(next)} />
          </PopoverContent>
        </Popover>
        <textarea
          autoFocus={!draft.title}
          rows={1}
          value={draft.title}
          aria-label={t("editor.title")}
          placeholder={t("manage.untitled")}
          onChange={(e) => change({ title: e.target.value })}
          onInput={(e) => {
            const el = e.currentTarget;
            el.style.height = "auto";
            el.style.height = `${el.scrollHeight}px`;
          }}
          className="mt-5 w-full resize-none bg-transparent text-hub-doc-title text-primary outline-none placeholder:text-tertiary"
        />

        <div className="mt-7 flex flex-col gap-0.5">
          <PropertyRow label={t("editor.section")}>
            {/* The name comes with the page, so it shows before the list of sections loads. */}
            <Popover open={sectionOpen} onOpenChange={setSectionOpen}>
              <PopoverTrigger asChild>
                <button
                  type="button"
                  aria-label={t("editor.section")}
                  className="flex h-8 w-fit max-w-full items-center gap-2 rounded-control border border-field bg-card px-3 text-body text-primary hover:border-strong"
                >
                  <Icon icon={Folder01Icon} size="sm" className="shrink-0 text-tertiary" />
                  {props.sectionName ? (
                    <span className="truncate">{props.sectionName}</span>
                  ) : (
                    <span className="truncate text-tertiary">{t("editor.chooseSection")}</span>
                  )}
                  <Icon icon={ArrowDown01Icon} size="sm" className="shrink-0 text-tertiary" />
                </button>
              </PopoverTrigger>
              <PopoverContent align="start" className="flex max-h-80 w-64 flex-col overflow-y-auto p-1">
                {sections.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    className="flex items-center gap-2 rounded-control px-2 py-1.5 text-left text-body text-primary hover:bg-subtle"
                    onClick={() => {
                      setSectionOpen(false);
                      if (s.id === props.sectionId) return;
                      setProps((p) => ({ ...p, sectionId: s.id, sectionName: s.name }));
                      void saveProps({ sectionId: s.id });
                    }}
                  >
                    <span aria-hidden className={cn("size-[18px] shrink-0 rounded-tag", TAG_CLASSES[toTagColor(s.color)].chip)} />
                    <span className="min-w-0 flex-1 truncate">{s.name}</span>
                    {s.id === props.sectionId && <Icon icon={Tick02Icon} size="sm" className="shrink-0 text-accent" />}
                  </button>
                ))}
              </PopoverContent>
            </Popover>
          </PropertyRow>
          <PropertyRow label={t("editor.owner")}>
            <Popover open={ownerOpen} onOpenChange={setOwnerOpen}>
              <PopoverTrigger asChild>
                <button type="button" aria-label={t("editor.owner")} className="flex h-8 w-fit max-w-full items-center gap-2 rounded-control text-body text-primary">
                  {owner ? (
                    <>
                      <PersonAvatar person={owner} />
                      <span className="truncate">{owner.name}</span>
                    </>
                  ) : (
                    <span className="truncate text-tertiary">{t("editor.chooseOwner")}</span>
                  )}
                </button>
              </PopoverTrigger>
              <PopoverContent align="start" className="w-80 p-2">
                <HubPeopleField
                  single
                  withRoles={false}
                  ariaLabel={t("editor.owner")}
                  value={{ userIds: props.owner ? [props.owner.id] : [], roleIds: [] }}
                  onChange={(next) => {
                    const ownerUserId = next.userIds[next.userIds.length - 1] ?? null;
                    if (!ownerUserId) return;
                    setOwnerOpen(false);
                    setProps((p) => ({ ...p, owner: p.owner && p.owner.id === ownerUserId ? p.owner : { id: ownerUserId, name: "", jobTitle: null, avatarUrl: null } }));
                    void saveProps({ ownerUserId });
                  }}
                />
              </PopoverContent>
            </Popover>
          </PropertyRow>
          <PropertyRow label={t("editor.whoSees")}>
            <button
              type="button"
              onClick={() => setAudienceOpen(true)}
              className="flex h-8 w-fit max-w-full items-center gap-2 rounded-control border border-field bg-card px-3 text-body text-primary hover:border-strong"
            >
              <Icon icon={UserGroupIcon} size="sm" className="shrink-0 text-tertiary" />
              <span className="truncate">{audienceLabel(props.audienceLabel)}</span>
              <Icon icon={ArrowDown01Icon} size="sm" className="shrink-0 text-tertiary" />
            </button>
          </PropertyRow>
          <PropertyRow label={t("editor.mustRead")} htmlFor="hub-must-read" className="min-h-10">
            <label {...mustReadHint} className="flex items-center gap-2.5 text-body text-primary">
              <Switch id="hub-must-read" checked={draft.mustRead} onCheckedChange={(mustRead) => change({ mustRead })} />
              {t("editor.mustReadHint")}
            </label>
          </PropertyRow>
          {draft.mustRead && (
            // No past day.
            <div className="ml-[158px] flex h-[60px] items-center gap-3 rounded-card bg-subtle px-4 py-3.5">
              <span className="text-label text-primary">{t("editor.agreeBy")}</span>
              <div className="ml-auto w-[180px]">
                <DatePicker
                  value={draft.agreeBy ?? ""}
                  onChange={(v) => change({ agreeBy: v || null })}
                  min={isoToday()}
                  ariaLabel={t("editor.agreeBy")}
                  clearable
                  className="h-8 text-hub-small"
                />
              </div>
            </div>
          )}
          {everPublished && draft.mustRead && agreement && agreement.needed > 0 && (
            <p className="mt-2 ml-[158px] text-hint text-secondary tabular-nums">
              {t("editor.agreedOf", { agreed: agreement.agreed, total: agreement.needed })}
            </p>
          )}
          <p className="mt-2 ml-[158px] text-hint text-tertiary">{t("editor.mustReadOffHint")}</p>
        </div>

        <hr className="my-6 border-divider" />

        <PageBodyEditor body={draft.body} onChange={(body) => change({ body })} excludePageId={page.id} />
      </div>

      <AudienceDialog
        open={audienceOpen}
        onOpenChange={setAudienceOpen}
        subject="page"
        value={props.audience}
        onApply={(audience, resolved) => {
          setProps((p) => ({ ...p, audience, audienceLabel: resolved?.label ?? (audience.mode === "EVERYONE" ? "EVERYONE" : String(resolved?.total ?? "")) }));
          void saveProps({ audience });
        }}
      />
      <Dialog open={discardOpen} onOpenChange={(open) => !discarding && setDiscardOpen(open)}>
        <DialogContent frame="simple">
          <DialogHeader>
            <DialogTitle>{t("editor.discardTitle")}</DialogTitle>
            <DialogDescription>{t("editor.discardLine")}</DialogDescription>
          </DialogHeader>
          <DialogFooter className="mt-7">
            <DialogCancel disabled={discarding} onClick={() => setDiscardOpen(false)}>
              {t("actions.cancel")}
            </DialogCancel>
            <Button type="button" variant="destructive" loading={discarding} onClick={() => void discard()}>
              {t("editor.discard")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

/** The page editor: the editor bar, the icon and title, the properties, and the block editor. */
export const PageEditorContainer: React.FC<{ id: string }> = ({ id }) => {
  const t = useTranslations("hub");
  const page = usePageEdit(id);
  // A discarded draft starts the editor afresh from what readers see.
  const [round, setRound] = React.useState(0);
  if (page.isLoading) {
    // The bar draws at once; the column waits with a ring, then a skeleton.
    return (
      <div className="-mt-2 flex flex-col">
        <div className="flex h-9 items-center">
          <BackLink parent={{ href: "/hub/handbook", label: t("handbook.title") }} />
        </div>
        <LoadingBlock
          className="mx-auto mt-6 w-full max-w-[760px]"
          skeleton={
            <div className="flex flex-col gap-4">
              <Skeleton className="h-11 w-3/4" />
              <Skeleton className="h-4 w-1/2" />
              <Skeleton className="h-4 w-1/3" />
            </div>
          }
        />
      </div>
    );
  }
  if (page.isError || !page.data) {
    return (
      <HubReadError
        error={page.error}
        title={t("editor.loadError")}
        back={{ href: "/hub/handbook", label: t("handbook.title") }}
        onRetry={() => void page.refetch()}
      />
    );
  }
  return (
    <Editor
      key={`${page.data.id}-${round}`}
      page={page.data}
      onReread={async () => (await page.refetch()).data}
      onDiscarded={async () => {
        await page.refetch();
        setRound((r) => r + 1);
      }}
    />
  );
};
