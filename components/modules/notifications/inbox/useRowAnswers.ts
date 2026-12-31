"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ActionResult } from "@/lib/errors/withActionError";
import { showActionError } from "@/lib/errors/errorToast";
import { useAnswers } from "@/components/modules/home/widgets/WaitingOnYouWidget";
import { setAnswersHeld } from "@/components/modules/notifications/utils/answersHeld";
import type { KeptAnswer, RowAnswer, WaitingItem } from "./waitingItems";

/** How long a declined row stays to say so. */
const DECLINED_MS = 5000;

const isHeld = (answer: RowAnswer) => answer.how === "sending" || answer.how === "approved" || answer.how === "done";

/**
 * The answers given in the panel. A row stays with its answer until its Undo is over; the list is not read meanwhile,
 * because the server leaves a held answer out at once.
 *
 * @param read reads the list again, whether or not it is paused
 */
export const useRowAnswers = (read: () => Promise<unknown>) => {
  const { approve, markDone } = useAnswers();
  const [answers, setAnswers] = useState<ReadonlyMap<string, KeptAnswer>>(new Map());
  const timers = useRef(new Set<ReturnType<typeof setTimeout>>());

  useEffect(() => {
    setAnswersHeld([...answers.values()].some(isHeld));
  }, [answers]);
  useEffect(() => {
    const running = timers.current;
    return () => {
      running.forEach(clearTimeout);
      setAnswersHeld(false);
    };
  }, []);

  const put = useCallback((item: WaitingItem, at: number, answer: RowAnswer) => {
    setAnswers((all) => new Map(all).set(item.card.key, { ...answer, item, at }));
  }, []);
  const drop = useCallback((key: string, unless?: RowAnswer["how"]) => {
    setAnswers((all) => {
      if (!all.has(key) || all.get(key)?.how === unless) return all;
      const next = new Map(all);
      next.delete(key);
      return next;
    });
  }, []);

  /** Undone, applied or refused: the row is the server's again once the list is read. */
  const release = async (key: string) => {
    try {
      await read();
    } finally {
      drop(key, "gone");
    }
  };

  const hold = async (item: WaitingItem, at: number, how: "approved" | "done", send: () => Promise<boolean>) => {
    const { key } = item.card;
    if (answers.has(key)) return;
    // Before the answer is out: the first thing it does is ask every list to read itself again.
    setAnswersHeld(true);
    put(item, at, { how: "sending" });
    if (await send()) put(item, at, { how });
    else await release(key);
  };

  return {
    answers,
    approve: (item: WaitingItem, at: number) => {
      const { card, request } = item;
      const accepted = {
        acceptShortBalance: request?.shortBalance === true,
        acceptRuleBreaks: request?.againstPolicy === true,
        name: request?.firstName,
      };
      const refused = (result: ActionResult<unknown>) => {
        if (card.kind !== "TIME_OFF") return;
        // Worded without a code: the answer somebody else gave first.
        if (!result.code && result.errorMessage) put(item, at, { how: "gone", text: result.errorMessage });
        else showActionError(result);
      };
      const back = () => void release(card.key);
      return hold(item, at, "approved", () => approve(card, accepted, { onTakenBack: back, onSettled: back }, refused));
    },
    markDone: (item: WaitingItem, at: number) => {
      const back = () => void release(item.card.key);
      return hold(item, at, "done", () => markDone(item.card, { onTakenBack: back, onSettled: back }));
    },
    declined: (item: WaitingItem, at: number) => {
      put(item, at, { how: "declined" });
      void read();
      const timer = setTimeout(() => {
        timers.current.delete(timer);
        drop(item.card.key);
      }, DECLINED_MS);
      timers.current.add(timer);
    },
    clear: (item: WaitingItem) => {
      drop(item.card.key);
      void read();
    },
  };
};
