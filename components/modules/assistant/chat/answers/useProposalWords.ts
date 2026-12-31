"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useShortDates } from "@/lib/date";
import { say, type Words } from "@/models/proposals/proposalWords";

/** A proposal card's words in the reader's language, its dates in the company's order. */
export const useProposalWords = (): ((words: Words | null | undefined) => string) => {
  const t = useTranslations("assistant.proposal");
  const tRoles = useTranslations("roles");
  const dates = useShortDates();
  return React.useMemo(() => {
    const translate = t as unknown as (key: string, values: Record<string, string | number>) => string;
    const wording = {
      t: translate,
      date: (iso: string, weekday?: boolean) => dates.date(iso, { weekday }),
      range: (start: string, end: string, weekday?: boolean) => dates.range(start, end, { weekday }),
      role: tRoles as unknown as (key: string) => string,
    };
    return (words: Words | null | undefined) => say(words, wording);
  }, [t, tRoles, dates]);
};
