"use client";

import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import type { ChatContext, ChatOrigin } from "@/models/assistant";

const PAGES: ChatOrigin[] = [
  "chat", "home", "people", "profile", "calendar", "attendance", "salary", "documents",
  "forms", "hub", "lifecycle", "reviews", "reports", "agents", "tasks", "inbox", "settings",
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

/** Null where no ideas are drawn for the page yet: none beat ideas that belong to another page. */
const IDEAS_BY_ORIGIN: Partial<Record<ChatOrigin, IdeaSet | null>> = {
  people: "people",
  profile: null,
  calendar: "calendar",
  attendance: "calendar",
  documents: "documents",
  agents: "agents",
  salary: "salary",
  home: "home",
};

const ROLES_PAGES = "/settings/people/roles";

/** A few questions worth asking here; with a selection, about the selected rows. */
export const useIdeas = () => {
  const pathname = usePathname() ?? "";
  const t = useTranslations("assistant.ideas");
  return (context: ChatContext | null, origin: ChatOrigin): string[] => {
    if (pathname.startsWith(ROLES_PAGES)) return [t("roles.one"), t("roles.two")];
    const set = context?.kind === "selection" ? "selection" : origin in IDEAS_BY_ORIGIN ? IDEAS_BY_ORIGIN[origin] : "other";
    if (!set) return [];
    return [t(`${set}.one`), t(`${set}.two`), t(`${set}.three`)];
  };
};
