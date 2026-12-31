"use client";

import React, { useState } from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";
import { whileSeen } from "@/lib/motion";
import { useAnswers } from "@/components/modules/waiting/hooks/useAnswers";
import type { DeckCard } from "@/components/modules/waiting/lib/deck";
import { DecisionCard } from "./DecisionCard";

const noop = () => undefined;

/** The most dashes under the title; past it, the counter alone. */
const MAX_DASHES = 9;
const LEAVE_MS = { approve: 240, skip: 300 } as const;
/** The press and one nod of the ring, before an approved card leaves. */
const NOD_MS = 750;

/** The deck as it was at the press: what the answer changes shows once the card is gone. */
type Leaving = { key: string; how: "approve" | "skip"; gone: boolean; deck: DeckCard[]; at: number };

/** The deck (Large): one card at a time, up to two behind it, the counter and a dash per card. */
export const DecisionDeck: React.FC<{
  deck: DeckCard[];
  preview?: boolean;
  onSkip: (key: string) => void;
  onAnswered: (key: string) => void;
  onUndone: (key: string) => void;
}> = ({ deck: now, preview, onSkip, onAnswered, onUndone }) => {
  const t = useTranslations("home");
  const answers = useAnswers();
  const [leaving, setLeaving] = useState<Leaving | null>(null);
  const [moved, setMoved] = useState(false);
  // Which card of the round the front one is: Skip moves on, past the last it starts again; an answered card leaves.
  const [seen, setSeen] = useState(1);
  const deck = leaving?.deck ?? now;
  const at = Math.min(leaving?.at ?? seen, deck.length);
  const front = deck[0];
  const next = deck[1];
  const behind = Math.min(2, deck.length - 1);
  const staysInDeck = leaving?.how === "skip" && front.kind !== "PROFILE";
  // The counter moves with the next card, not after it.
  const count = leaving?.gone && !staysInDeck ? Math.max(1, deck.length - 1) : deck.length;
  const shownAt = leaving?.gone && staysInDeck ? (at % deck.length) + 1 : Math.min(at, count);

  /**
   * The card animates away while its answer goes out: approved, it nods first. It stays the front card until the deck is
   * read again — the server leaves an answered card out — so a refused answer simply brings it back.
   */
  const leave = async (how: "approve" | "skip", then: () => unknown, nods = false) => {
    if (!front || leaving) return;
    setLeaving({ key: front.key, how, gone: !nods, deck: now, at });
    setMoved(true);
    const answered = Promise.resolve().then(then).catch(() => false);
    if (nods) {
      const refused = await Promise.race([whileSeen(NOD_MS).then(() => false), answered.then((kept) => kept === false || new Promise<boolean>(() => undefined))]);
      if (refused) {
        setLeaving(null);
        return;
      }
      setLeaving((all) => all && { ...all, gone: true });
    }
    await Promise.all([whileSeen(LEAVE_MS[how]), answered]);
    setLeaving(null);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col gap-3">
      <div className="flex items-center gap-2.5">
        <span key={`${shownAt} ${count}`} className={cn("shrink-0 text-label leading-5 font-semibold text-accent-text", moved && "deck-count")}>
          {t("waitingOnYou.counter", { at: shownAt, count })}
        </span>
        {count <= MAX_DASHES && (
          <span className="flex flex-1 gap-1" aria-hidden>
            {Array.from({ length: count }, (_, i) => (
              <span key={i} className="h-1 flex-1 overflow-hidden rounded-pill bg-divider">
                {i === shownAt - 1 && <span key={`${shownAt} ${count}`} className={cn("block h-full rounded-pill bg-accent", moved && "deck-dash")} />}
              </span>
            ))}
          </span>
        )}
      </div>
      <div className="relative min-h-0 flex-1 pr-5 pb-3">
        {behind >= 2 && (
          <span aria-hidden className="absolute inset-0 translate-x-[18px] translate-y-[10px] rotate-[3.5deg] rounded-panel bg-accent-subtle" />
        )}
        {behind >= 1 && !leaving?.gone && (
          <span
            aria-hidden
            className={cn(
              "absolute inset-0 translate-x-[9px] translate-y-[5px] rotate-[1.75deg] rounded-panel border",
              behind >= 2 ? "border-divider bg-card" : "border-accent-muted bg-accent-subtle",
            )}
          />
        )}
        {next && leaving?.gone && (
          <div inert className="deck-next absolute inset-0 mr-5 mb-3">
            <DecisionCard card={next} leaving={null} preview onApprove={noop} onSkip={noop} onDone={noop} />
          </div>
        )}
        {front && (
          <DecisionCard
            key={front.key}
            card={front}
            preview={preview}
            leaving={leaving?.key === front.key ? (leaving.gone ? leaving.how : "nod") : null}
            onApprove={(accepted) =>
              void leave("approve", async () => {
                const key = front.key;
                const back = () => onUndone(key);
                const kept = await answers.approve(front, accepted, { onUndone: back, onSettled: back });
                if (kept) onAnswered(key);
                return kept;
              }, true)
            }
            onDone={() => void leave("approve", () => answers.markDone(front))}
            onSkip={
              deck.length > 1 || front.kind === "PROFILE"
                ? () =>
                    void leave("skip", () => {
                      onSkip(front.key);
                      // Put away, the card leaves the deck instead of going to its back.
                      if (front.kind !== "PROFILE") setSeen(at % deck.length + 1);
                    })
                : undefined
            }
          />
        )}
      </div>
    </div>
  );
};
