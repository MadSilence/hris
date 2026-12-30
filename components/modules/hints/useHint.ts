"use client";

import { useEffect, useMemo } from "react";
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
