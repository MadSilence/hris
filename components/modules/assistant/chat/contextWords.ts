"use client";

import { useTranslations } from "next-intl";
import type { ChatContext, ChatOrigin } from "../model/types";

const PAGES: ChatOrigin[] = [
  "chat", "home", "people", "profile", "calendar", "attendance", "salary", "documents",
  "hub", "lifecycle", "reviews", "reports", "agents", "tasks", "inbox", "settings",
];

/** A tab's name as the panel says it: "People", "Agents & flows". */
export const usePageName = () => {
  const t = useTranslations("assistant.pages");
  return (page: string) => (PAGES.includes(page as ChatOrigin) ? t(page as ChatOrigin) : page);
};

/** The chip's words: "About: People · 20", "About: 3 people selected", "About: Team coverage". */
export const useContextLabel = () => {
  const t = useTranslations("assistant");
  const pageName = usePageName();
  return (context: ChatContext | null): string | null => {
    if (!context) return null;
    switch (context.kind) {
      case "selection":
        return t("chip.selection", { what: t("selection.count", { noun: context.noun, count: context.count }) });
      case "named":
        return t("chip.named", { name: context.name });
      case "page":
        return context.count === null || context.count === undefined
          ? t("chip.page", { page: pageName(context.page) })
          : t("chip.pageCount", { page: pageName(context.page), count: context.count });
    }
  };
};

type IdeaSet = "people" | "selection" | "calendar" | "documents" | "agents" | "salary" | "home" | "other";

const IDEAS_BY_ORIGIN: Partial<Record<ChatOrigin, IdeaSet>> = {
  people: "people",
  profile: "people",
  calendar: "calendar",
  attendance: "calendar",
  documents: "documents",
  agents: "agents",
  salary: "salary",
  home: "home",
};

/** Three questions worth asking here; with a selection, about the selected rows. */
export const useIdeas = () => {
  const t = useTranslations("assistant.ideas");
  return (context: ChatContext | null, origin: ChatOrigin): string[] => {
    const set: IdeaSet = context?.kind === "selection" ? "selection" : IDEAS_BY_ORIGIN[origin] ?? "other";
    return [t(`${set}.one`), t(`${set}.two`), t(`${set}.three`)];
  };
};
