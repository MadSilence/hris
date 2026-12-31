"use client";

import * as React from "react";
import { createPortal } from "react-dom";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import type { UserSettingsDTO } from "@/api/modules/userSettings/dto";
import { useImpersonationContext } from "@/components/providers/ImpersonationProvider/ImpersonationProvider";
import { USER_SETTINGS_QK, useUserSettings } from "@/components/modules/userSettings/hooks";
import { Button } from "@/components/desact/button";
import { useTopDialog } from "@/components/desact/beside-dialogs";
import { useIsMobile } from "@/components/desact/use-mobile";
import { cn } from "@/lib/cn";
import { ActionStatus } from "@/components/models/ActionStatus";
import { hintSeenAction, reportOpenedAction } from "./actions";
import { hintSpec, isHintId, type HintId } from "../catalogue";
import { hintTarget, inSight, ringOf, wordsOn } from "./pageBoxes";
import { placeHint, type Box, type Placed } from "./place";
import { currentAsks, isLedTo, leadTo, onAsksChange, onHintNews, type HintAsk } from "../store";

const LOOK_EVERY = 300;
/** A place with no room for its card is tried again after this long: the page may have changed. */
const NO_ROOM_FOR = 3000;
/** The card, its line and the outline, all in. */
const PLAYS_FOR = 900;
const DAY = 24 * 60 * 60 * 1000;

const NO_ASKS: readonly HintAsk[] = [];
const MENU_OPEN = "[data-radix-popper-content-wrapper]";

const WIDTH = { narrow: "max-w-72", medium: "max-w-[340px]", wide: "max-w-[520px]", widest: "max-w-[650px]" } as const;

type View = { width: number; height: number };
type Shown = {
  ask: HintAsk;
  target: HTMLElement;
  ring: ReturnType<typeof ringOf>;
  /** Where the card stands; null while it is measured. */
  placed: Placed | null;
  /** How far the thing, and the card with it, has moved since. */
  moved: { x: number; y: number };
  view: View;
};

const viewNow = (): View => ({ width: window.innerWidth, height: window.innerHeight });
const STILL = { x: 0, y: 0 };
const shiftedBy = ({ x, y }: { x: number; y: number }) => `translate(${x} ${y})`;

const staysIn = (view: View, card: Placed["card"], moved: { x: number; y: number }, el: HTMLElement) =>
  card.left + moved.x >= 0 && card.top + moved.y >= 0
  && card.left + moved.x + el.offsetWidth <= view.width && card.top + moved.y + el.offsetHeight <= view.height;

const sameBox = (a: Box, b: Box) =>
  Math.abs(a.left - b.left) < 1 && Math.abs(a.top - b.top) < 1 && Math.abs(a.width - b.width) < 1 && Math.abs(a.height - b.height) < 1;

/**
 * Shows one first-time hint at a time: a card, a line to what it is about and an outline round that. Nothing is dimmed
 * and the page works as usual. It goes on Got it, on Escape and when the thing is used, and only then counts as seen, on
 * the account: scrolling, resizing or a click elsewhere never spends it. It moves with the thing it is about, hides while
 * that is out of view and comes back with it. Using the thing first counts too, so it is never explained to somebody who
 * found it.
 */
export const HintHost: React.FC = () => {
  const { data: settings } = useUserSettings();
  const { isImpersonating } = useImpersonationContext();
  const phone = useIsMobile();
  // Somebody acting as another person would use up that person's hints.
  if (!settings || isImpersonating || phone) return null;
  return <Hints settings={settings} />;
};

const Hints: React.FC<{ settings: UserSettingsDTO }> = ({ settings }) => {
  const t = useTranslations("hints");
  const queryClient = useQueryClient();
  const asks = React.useSyncExternalStore(onAsksChange, currentAsks, () => NO_ASKS);
  const topDialog = useTopDialog();
  const [shown, setShown] = React.useState<Shown | null>(null);
  const cardRef = React.useRef<HTMLDivElement>(null);
  const seenHere = React.useRef(new Set<string>());
  const seenWhenAsked = React.useRef(new WeakMap<HintAsk, boolean>());
  const noRoom = React.useRef(new Map<string, number>());
  const settling = React.useRef<{ mark: string; box: Box } | null>(null);
  /** The hint begun and not answered: hidden for now, it keeps its turn. */
  const begun = React.useRef<HintAsk["mark"] | null>(null);
  // A hint is drawn once: moved with its page, it is simply there.
  const played = React.useRef<HintAsk["mark"] | null>(null);
  const latest = React.useRef(settings);
  latest.current = settings;

  const isSeen = React.useCallback((id: string) => seenHere.current.has(id) || latest.current.dismissedHints.includes(id), []);

  const keep = React.useCallback((next: UserSettingsDTO | undefined) => {
    if (!next) return;
    queryClient.setQueryData<UserSettingsDTO>(USER_SETTINGS_QK, (now) =>
      now ? { ...now, dismissedHints: next.dismissedHints, reportOpens: next.reportOpens } : now);
  }, [queryClient]);

  const record = React.useCallback((id: HintId) => {
    if (isSeen(id)) return;
    seenHere.current.add(id);
    // Not kept is not worth a word: the hint would show once more another day.
    void hintSeenAction(id).then((result) => {
      if (result.status === ActionStatus.SUCCESS) keep(result.data);
    }, () => undefined);
  }, [isSeen, keep]);

  /** Answered: it counts as seen, and the second of a pair may follow the first. */
  const answer = React.useCallback((id: HintId) => {
    if (id === "describe-flow") leadTo("draft-with-ai");
    else if (isLedTo(id)) leadTo(null);
    record(id);
    begun.current = null;
    setShown(null);
  }, [record]);

  React.useEffect(() => onHintNews((news) => {
    if (news.kind === "used") {
      record(news.id);
      setShown((now) => (now?.ask.id === news.id ? null : now));
    } else if (!isSeen("pin-report") || !isSeen("report-on-home")) {
      void reportOpenedAction(news.report).then((result) => {
        if (result.status === ActionStatus.SUCCESS) keep(result.data);
      }, () => undefined);
    }
  }), [isSeen, keep, record]);

  // Using the thing is the best answer to its hint, shown or not.
  React.useEffect(() => {
    const used = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const marked = event.target.closest<HTMLElement>("[data-hint]")
        ?? event.target.closest("button, a[href], [role='tab']")?.querySelector<HTMLElement>("[data-hint]");
      const id = marked?.dataset.hint?.split(":")[0];
      if (!id || !isHintId(id)) return;
      if (shown?.ask.id === id) answer(id);
      else record(id);
    };
    document.addEventListener("click", used, true);
    return () => document.removeEventListener("click", used, true);
  }, [answer, record, shown]);

  const allowed = React.useCallback((ask: HintAsk): boolean => {
    const spec = hintSpec(ask.id);
    if (isSeen(ask.id)) return false;
    const now = latest.current;
    if (spec.step && spec.step.at > 1 && !isLedTo(ask.id)) return false;
    if (spec.afterDays) {
      const first = now.welcomeCompletedAt ? new Date(now.welcomeCompletedAt).setHours(0, 0, 0, 0) : null;
      if (first === null || Date.now() < first + spec.afterDays * DAY) return false;
    }
    if (spec.afterHint) {
      const before = seenWhenAsked.current.get(ask) ?? isSeen(spec.afterHint);
      seenWhenAsked.current.set(ask, before);
      if (!before) return false;
    }
    if (spec.nothingPinned && (now.reportPins ?? []).length > 0) return false;
    if (spec.reportOpens && (ask.report ? now.reportOpens?.[ask.report] ?? 0 : 0) < spec.reportOpens) return false;
    return (noRoom.current.get(ask.mark) ?? 0) < Date.now();
  }, [isSeen]);

  const look = React.useCallback(() => {
    if (document.hidden) return;
    if (shown) {
      const asked = currentAsks().find((ask) => ask.mark === shown.ask.mark);
      // Drawn anew, the same thing may be another element.
      const target = asked && hintTarget(asked.mark);
      if (!target || (topDialog && !topDialog.contains(target)) || !inSight(target)) {
        setShown(null);
        return;
      }
      const ring = ringOf(target);
      const view = viewNow();
      const resized = view.width !== shown.view.width || view.height !== shown.view.height;
      if (!resized && asked === shown.ask && target === shown.target && sameBox(ring.box, shown.ring.box)) return;
      const moved = {
        x: shown.moved.x + ring.box.left - shown.ring.box.left,
        y: shown.moved.y + ring.box.top - shown.ring.box.top,
      };
      const sameSize = Math.abs(ring.box.width - shown.ring.box.width) < 1 && Math.abs(ring.box.height - shown.ring.box.height) < 1;
      const goesAlong = !resized && sameSize && asked === shown.ask && shown.placed !== null && cardRef.current !== null
        && staysIn(view, shown.placed.card, moved, cardRef.current);
      setShown({ ...shown, ask: asked, target, ring, view, ...(goesAlong ? { moved } : { moved: STILL, placed: null }) });
      return;
    }
    if (document.querySelector(MENU_OPEN)) return;
    // What has yet to come may move everything on the page.
    if (queryClient.isFetching({ predicate: (query) => query.state.data === undefined }) > 0) return;
    // A page still loading has not asked for its own hints yet.
    const loading = queryClient.isFetching() > 0;
    if (begun.current && isSeen(begun.current.split(":")[0])) begun.current = null;
    const waits = begun.current;
    const waited = waits !== null && currentAsks().some((ask) => ask.mark === waits) ? hintTarget(waits) : null;
    const turn = waited && !(topDialog && !topDialog.contains(waited)) ? waits : null;
    const ready = currentAsks()
      .filter((ask) => (turn === null || ask.mark === turn) && allowed(ask) && !(loading && hintSpec(ask.id).last))
      .sort((a, b) => Number(hintSpec(a.id).last ?? false) - Number(hintSpec(b.id).last ?? false));
    for (const ask of ready) {
      const target = hintTarget(ask.mark);
      if (!target || (topDialog && !topDialog.contains(target)) || !inSight(target)) continue;
      const ring = ringOf(target);
      const before = settling.current;
      settling.current = { mark: ask.mark, box: ring.box };
      // The page is still arranging itself while the thing moves.
      if (before?.mark === ask.mark && sameBox(before.box, ring.box)) setShown({ ask, target, ring, placed: null, moved: STILL, view: viewNow() });
      return;
    }
    settling.current = null;
  }, [allowed, isSeen, queryClient, shown, topDialog]);

  React.useEffect(() => {
    if (asks.length === 0 && !shown) return;
    const timer = window.setInterval(look, LOOK_EVERY);
    window.addEventListener("resize", look);
    window.addEventListener("scroll", look, true);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("resize", look);
      window.removeEventListener("scroll", look, true);
    };
  }, [asks, look, shown]);

  // The card is measured unseen, then stood where its line has room.
  React.useLayoutEffect(() => {
    if (!shown || shown.placed || !cardRef.current) return;
    const placed = placeHint({
      target: shown.ring.box,
      card: { width: cardRef.current.offsetWidth, height: cardRef.current.offsetHeight },
      view: { width: window.innerWidth, height: window.innerHeight },
      words: wordsOn(topDialog ?? document.body, shown.target),
      side: hintSpec(shown.ask.id).side,
    });
    if (!placed) {
      // One already begun comes back as soon as there is room.
      if (begun.current !== shown.ask.mark) noRoom.current.set(shown.ask.mark, Date.now() + NO_ROOM_FOR);
      setShown(null);
      return;
    }
    begun.current = shown.ask.mark;
    setShown({ ...shown, placed });
  }, [shown, topDialog]);

  const placedMark = shown?.placed ? shown.ask.mark : null;
  React.useEffect(() => {
    if (!placedMark) return;
    const timer = window.setTimeout(() => {
      played.current = placedMark;
    }, PLAYS_FOR);
    return () => window.clearTimeout(timer);
  }, [placedMark]);

  React.useEffect(() => {
    if (!shown?.placed) return;
    const { id } = shown.ask;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || document.querySelector(MENU_OPEN)) return;
      event.stopImmediatePropagation();
      event.preventDefault();
      answer(id);
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [answer, shown]);

  if (!shown) return null;
  const { ask, placed, ring, moved } = shown;
  const spec = hintSpec(ask.id);
  const stacked = spec.size === "narrow" || spec.size === "medium";
  const step = spec.step ? (
    <span className="shrink-0 text-label font-medium text-secondary">{t("step", spec.step)}</span>
  ) : null;
  const gotIt = <Button type="button" onClick={() => answer(ask.id)}>{t("gotIt")}</Button>;

  return createPortal(
    // Usable over an open window as the side panel is; what is outside the card lets every click through.
    <div data-beside-dialogs="" data-hint-card="" data-hint-plays={played.current === ask.mark ? undefined : ""} className="pointer-events-none fixed inset-0 z-[60]">
      {placed ? (
        <>
          <span
            aria-hidden
            data-slot="hint-ring"
            className="absolute border-2 border-accent"
            style={{ left: ring.box.left, top: ring.box.top, width: ring.box.width, height: ring.box.height, borderRadius: ring.radius }}
          />
          <svg aria-hidden className="absolute inset-0 size-full text-accent">
            <g transform={shiftedBy(moved)} fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
              <path data-slot="hint-line" pathLength={1} d={placed.line} />
              <path data-slot="hint-head" d={placed.head} />
            </g>
          </svg>
        </>
      ) : null}
      <div
        ref={cardRef}
        role="status"
        data-slot="hint-card"
        data-state={placed ? "open" : "closed"}
        style={placed ? { left: placed.card.left + moved.x, top: placed.card.top + moved.y } : { left: 0, top: 0 }}
        className={cn(
          "absolute flex w-max rounded-panel border-[1.5px] border-accent bg-card text-primary shadow-hint",
          stacked ? "flex-col gap-4 px-[22px] py-5" : "items-center gap-6 py-4 pr-5 pl-[22px]",
          WIDTH[spec.size],
          placed ? "pointer-events-auto" : "invisible",
        )}
      >
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <p className="font-heading text-hint-title font-semibold">{t(`${ask.id}.title`, ask.values ?? {})}</p>
          <p className="text-body text-secondary">{t(`${ask.id}.text`, ask.values ?? {})}</p>
        </div>
        {stacked ? (
          <div className="flex items-center justify-between gap-4">
            {gotIt}
            {step}
          </div>
        ) : (
          <>
            {step}
            {gotIt}
          </>
        )}
      </div>
    </div>,
    document.body,
  );
};
