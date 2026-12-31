"use client";

import { useEffect, useMemo, useState } from "react";
import type { HintId } from "./catalogue";
import { askForHint, type HintValues } from "./store";

type Options = {
  /** Tells several places of one hint apart, such as the cards of a list. */
  of?: string;
  values?: HintValues;
  report?: string;
};

export const hintMark = (id: HintId, of?: string): { "data-hint": string } => ({ "data-hint": of ? `${id}:${of}` : id });

/**
 * Asks for a first-time hint while `ready`: whether it shows, and when, is the host's. Spread what it returns on the
 * thing the hint points at; a click there counts as having found it.
 */
export const useHint = (id: HintId, ready: boolean, { of, values, report }: Options = {}): { "data-hint": string } => {
  const mark = hintMark(id, of)["data-hint"];
  const told = values ? JSON.stringify(values) : null;
  useEffect(() => {
    if (!ready) return;
    return askForHint({ id, mark, report, values: told ? (JSON.parse(told) as HintValues) : undefined });
  }, [id, mark, ready, report, told]);
  return useMemo(() => ({ "data-hint": mark }), [mark]);
};

const STOOD_FOR = 1000;

/**
 * True once `now` has held for a moment, and from then on. For a reason that comes and goes as the page is moved: it is
 * not taken for one while the page is still finding its start, and a hint it brought stays when it passes.
 */
export const useStood = (now: boolean): boolean => {
  const [stood, setStood] = useState(false);
  useEffect(() => {
    if (stood || !now) return;
    const timer = window.setTimeout(() => setStood(true), STOOD_FOR);
    return () => window.clearTimeout(timer);
  }, [now, stood]);
  return stood;
};
