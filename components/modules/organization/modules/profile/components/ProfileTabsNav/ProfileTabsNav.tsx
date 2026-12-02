"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Tabs, TabsList, TabsTrigger } from "@/components/desact/tabs";
import {
  useProfileEditGuard,
} from "@/components/modules/organization/modules/profile/context/ProfileEditGuard";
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
 * The order is the owner's. Public Profile is UI only for now — it opens `ProfileComingSoonTab` — and carries no
 * resource: it is ungated until there is something behind it worth a permission. Salary is built (2026-12-01). Notes is built (2026-11-27): `PEOPLE.NOTES` on the person, or the person themself once a note
 * is shown to them — the server answers both in the capabilities, and there is no locked state (N15, spec "Where"). Forms carries none either: it shows the person's answered questionnaires, and the
 * backend gives the processes right all of them and the person what they answered themself.
 */
const TABS: TabDef[] = [
  { id: "public-profile", labelKey: "publicProfile" },
  { id: "personal", labelKey: "personal" },
  { id: "documents", labelKey: "documents", resource: "PEOPLE.DOCUMENTS" },
  { id: "time-off", labelKey: "timeOff", resource: "PEOPLE.TIME_OFF" },
  // Its own right (SA5): PEOPLE.SALARY on the person — a manager without it has no Salary tab (SK24). The person always
  // sees their own, the short view (SK18; SALARY_DESIGN.md § 6.3) — the server answers which view.
  { id: "salary", labelKey: "salary", resource: "PEOPLE.SALARY", self: true },
  { id: "attendance", labelKey: "attendance", resource: "PEOPLE.ATTENDANCE" },
  { id: "forms", labelKey: "forms" },
  // The person, their line manager and REVIEWS.RESULT holders (DECISIONS.md § "Performance reviews — the second
  // sitting", Q6); each sees a different part, and the backend answers which (REVIEWS_DESIGN.md § 12.6).
  { id: "reviews", labelKey: "reviews", resource: "REVIEWS.RESULT", personAndManager: true },
  // Whoever may see the person's processes, and the person for the tasks they do themselves (profile-tasks, TO3:
  // a colleague without access has no Tasks tab at all). The server answers what each of them sees (§ 4.12).
  { id: "tasks", labelKey: "tasks", resource: "PEOPLE.LIFECYCLE_PROCESSES", self: true },
  { id: "notes", labelKey: "notes", resource: "PEOPLE.NOTES" },
];

type Props = {
  userId: string;
  /**
   * What the caller may do to *this* person, straight from the server. The client used to work it
   * out from the scope names on its own permissions, which answered "may I, at all" and not "may I,
   * on them" — and was a second copy of the permission model besides.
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
  const isSelf = Boolean(viewer?.id) && viewer?.id === userId;
  const visibleTabs = TABS.filter((tab) =>
    !tab.resource || canSeeTab(tab.resource) || (tab.personAndManager && personOrManager) || (tab.self && isSelf));

  const active =
    visibleTabs.find((tab) => pathname === `${base}/${tab.id}`)?.id ?? "personal";

  // W11 (the owner, 2026-11-23): a tab the reader may not see, opened by its address, sends them to the first tab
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
      <TabsList>
        {visibleTabs.map((tab) => {
          const href = `${base}/${tab.id}`;

          return (
            <TabsTrigger key={tab.id} value={tab.id} asChild>
              <Link
                href={href}
                className="no-underline"
                onClick={(e) => guardLink(e, href)}
              >
                {t(`profile.tabs.${tab.labelKey}`)}
              </Link>
            </TabsTrigger>
          );
        })}
      </TabsList>
    </Tabs>
  );
}
