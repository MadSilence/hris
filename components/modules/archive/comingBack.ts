"use client";

import * as React from "react";
import type { HeldActionKind } from "@/models/heldActions";

/** What is on its way back from the archive, by kind: a tab's count stands outside the list that brings it back. */
const waiting = new Map<HeldActionKind, ReadonlySet<string>>();
const readers = new Set<() => void>();

const change = (kind: HeldActionKind, edit: (ids: Set<string>) => void) => {
  const next = new Set(waiting.get(kind));
  edit(next);
  waiting.set(kind, next);
  readers.forEach((read) => read());
};

export const addComingBack = (kind: HeldActionKind, id: string) => change(kind, (ids) => ids.add(id));
export const dropComingBack = (kind: HeldActionKind, id: string) => change(kind, (ids) => ids.delete(id));

const NOTHING: ReadonlySet<string> = new Set();
const subscribe = (read: () => void) => {
  readers.add(read);
  return () => void readers.delete(read);
};

export const useComingBack = (kind: HeldActionKind): ReadonlySet<string> =>
  React.useSyncExternalStore(subscribe, () => waiting.get(kind) ?? NOTHING, () => NOTHING);
