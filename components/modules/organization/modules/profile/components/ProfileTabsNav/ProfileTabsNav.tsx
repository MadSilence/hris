"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Tabs, TabsList, TabsTrigger } from "@/components/desact/tabs";
import {
  useProfileEditGuard,
} from "@/components/modules/organization/modules/profile/context/ProfileEditGuard";
import { useMyTasks } from "@/components/modules/lifecycle/hooks/useLifecycleQueries";
import { isDocumentRequest } from "@/components/modules/signing/components/RequestBox";
import type { ResourceCode } from "@/models/access";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider";

type TabDef = {
  id: string;
  labelKey: "publicProfile" | "personal" | "documents" | "timeOff" | "salary" | "attendance" | "forms" | "reviews" | "tasks" | "notes";
  /** Undefined = always visible. Otherwise the tab is hidden without VIEW on this resource. */
  resource?: ResourceCode;
  /** Shown also to the person and to their line manager, whatever their rights. */
  personAndManager?: boolean;
  /** Shown also to the person themself, whatever their rights. */
  self?: boolean;
};

/**
 * Public Profile is ungated until there is something behind it. Notes, Salary and Forms rely on the server's flag on
 * this person: Notes is `PEOPLE.NOTES` or the person once a note is shown to them; Forms is `PEOPLE.FORMS` or the person.
 */
const TABS: TabDef[] = [
  { id: "public-profile", labelKey: "publicProfile" },
  { id: "personal", labelKey: "personal" },
  { id: "documents", labelKey: "documents", resource: "PEOPLE.DOCUMENTS" },
  { id: "time-off", labelKey: "timeOff", resource: "PEOPLE.TIME_OFF" },
  // Its own right: PEOPLE.SALARY on the person — a manager without it has no Salary tab. The person always
  // sees their own, the short view — the server answers which view.
  { id: "salary", labelKey: "salary", resource: "PEOPLE.SALARY", self: true },
  { id: "attendance", labelKey: "attendance", resource: "PEOPLE.ATTENDANCE" },
  { id: "forms", labelKey: "forms", resource: "PEOPLE.FORMS" },
  // The person, their line manager and REVIEWS.RESULT holders;
  // each sees a different part, and the backend answers which.
  { id: "reviews", labelKey: "reviews", resource: "REVIEWS.RESULT", personAndManager: true },
  // Whoever may see the person's processes, and the person for the tasks they do themselves (a colleague without access has no Tasks tab at all). The server answers what each of them sees.
  { id: "tasks", labelKey: "tasks", resource: "PEOPLE.LIFECYCLE_PROCESSES", self: true },
  { id: "notes", labelKey: "notes", resource: "PEOPLE.NOTES" },
];

type Props = {
  userId: string;
  /**
   * What the caller may do to *this* person, straight from the server — not worked out from the caller's own scope
   * names, which answer "may I, at all" rather than "may I, on them".
   */
  capabilities?: Record<string, string[]>;
  /** The person's line manager today, for the tabs the manager sees without a right. */
  managerId?: string | null;
};

export function ProfileTabsNav({ userId, capabilities, managerId }: Props) {
  const t = useTranslations("organization");
  const { user: viewer } = useCurrentUser();
  const pathname = usePathname();
  const router = useRouter();
  const base = `/organization/people/${userId}`;

  // An unsaved draft below asks before a tab is left (the question lives in `ProfileEditGuardProvider`).
  const { guardLink } = useProfileEditGuard();

  /**
   * One lookup, no reasoning. Own profile, System Owner and every scope shape are already accounted
   * for by the server, which resolved the answer against this person.
   */
  const canSeeTab = (resource: ResourceCode) =>
    (capabilities?.[resource] ?? []).includes("VIEW");

  const personOrManager = Boolean(viewer?.id) && (viewer?.id === userId || viewer?.id === managerId);
  // The same list the Documents tab reads: a request there for the reader to answer.
  const myTasks = useMyTasks(false);
  const documentAsked = (myTasks.data ?? []).some((task) => isDocumentRequest(task) && task.subject.id === userId);
  const isSelf = Boolean(viewer?.id) && viewer?.id === userId;
  const visibleTabs = TABS.filter((tab) =>
    !tab.resource || canSeeTab(tab.resource) || (tab.personAndManager && personOrManager) || (tab.self && isSelf));

  const active =
    visibleTabs.find((tab) => pathname === `${base}/${tab.id}`)?.id ?? "personal";

  // A tab the reader may not see, opened by its address, sends them to the first tab
  // they may see — not to "This is private" under a highlighted Personal info. Only once the answer is in: without a
  // capability map, or (for Reviews) before the viewer is known, a hidden tab may yet turn out to be theirs.
  const requested = TABS.find((tab) => pathname === `${base}/${tab.id}`);
  const hiddenByAddress =
    requested !== undefined &&
    capabilities !== undefined &&
    (!(requested.personAndManager || requested.self) || Boolean(viewer?.id)) &&
    !visibleTabs.includes(requested);
  const firstVisible = visibleTabs[0]?.id;
  useEffect(() => {
    if (hiddenByAddress && firstVisible) router.replace(`${base}/${firstVisible}`);
  }, [hiddenByAddress, firstVisible, base, router]);

  return (
    <Tabs value={active} className="w-full">
      {/* The bar spans the page, so it divides the header from the tab across the whole width. */}
      <TabsList className="w-full self-stretch">
        {visibleTabs.map((tab) => {
          const href = `${base}/${tab.id}`;

          return (
            <TabsTrigger key={tab.id} value={tab.id} asChild className="text-secondary @max-[1000px]/page:px-[9px]">
              <Link
                href={href}
                className="no-underline"
                onClick={(e) => guardLink(e, href)}
              >
                {t(`profile.tabs.${tab.labelKey}`)}
                {tab.id === "documents" && documentAsked && (
                  <span role="img" aria-label={t("profile.tabs.documentAsked")} className="ml-1.5 size-1.5 rounded-pill bg-accent" />
                )}
              </Link>
            </TabsTrigger>
          );
        })}
      </TabsList>
    </Tabs>
  );
}
