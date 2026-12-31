"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";

type Kind = "required" | "optional";
type Counted = { required: number; optional: number };

type Scope = {
  /** The group the form marks; null when its fields are all of one kind. */
  marked: Kind | null;
  count: (kind: Kind, sometimes: boolean) => () => void;
};

const ScopeContext = React.createContext<Scope | null>(null);

const NONE: Counted = { required: 0, optional: 0 };

/** The smaller group is marked; a tie marks the required. */
export const markedGroup = (always: Counted, sometimes: Counted): Kind | null => {
  if (always.required + sometimes.required === 0 || always.optional + sometimes.optional === 0) return null;
  return always.required <= always.optional ? "required" : "optional";
};

/**
 * One form: its fields' labels are counted, and only the smaller of the two groups is marked — a star on the required or
 * "Optional" on the rest, never both. Dialogs and settings sheets are forms already; a form on a page wraps itself.
 */
export const FormMarks: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [counted, setCounted] = React.useState({ always: NONE, sometimes: NONE });
  const count = React.useCallback((kind: Kind, sometimes: boolean) => {
    const group = sometimes ? "sometimes" : "always";
    const add = (by: number) => setCounted((now) => ({ ...now, [group]: { ...now[group], [kind]: now[group][kind] + by } }));
    add(1);
    return () => add(-1);
  }, []);
  const marked = markedGroup(counted.always, counted.sometimes);
  const scope = React.useMemo(() => ({ marked, count }), [marked, count]);
  return <ScopeContext.Provider value={scope}>{children}</ScopeContext.Provider>;
};

const useMark = (kind: Kind, sometimes: boolean) => {
  const scope = React.useContext(ScopeContext);
  const count = scope?.count;
  React.useLayoutEffect(() => count?.(kind, sometimes), [count, kind, sometimes]);
  return scope ? scope.marked === kind : kind === "required";
};

/**
 * What a label says about its field, if its form marks that group; outside a form, a required field is starred. Both are
 * drawn by the stylesheet, so the label's own words stay the field's name. The star is Wine whatever the company's
 * accent: it marks a rule of the form, not the brand.
 */
export const FieldMark: React.FC<{
  required: boolean;
  /** Comes and goes with an answer in the form: it does not decide which group is marked, so the other marks do not jump. */
  sometimes?: boolean;
  className?: string;
}> = ({ required, sometimes = false, className }) => {
  const t = useTranslations("common");
  if (!useMark(required ? "required" : "optional", sometimes)) return null;
  return required ? (
    <span aria-hidden className={cn("ml-1 font-semibold text-required-mark after:content-['*']", className)} />
  ) : (
    <span
      aria-hidden
      data-word={t("fields.optional")}
      className={cn("ml-1.5 font-normal text-tertiary after:content-[attr(data-word)]", className)}
    />
  );
};
