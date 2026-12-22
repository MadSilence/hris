import { peopleBySkillHref } from "@/components/modules/publicProfile/lib";
import { postHref } from "@/lib/navigation/postLink";
import type { SearchItem, SearchKind } from "@/models/search";

/** Group headings, sentence case — keys of the `search` catalogue. */
export const SEARCH_KIND_LABELS = {
  PEOPLE: "kinds.people",
  SKILL: "kinds.skills",
  DEPARTMENT: "kinds.departments",
  TEAM: "kinds.teams",
  OFFICE: "kinds.offices",
  LEGAL_ENTITY: "kinds.legalEntities",
  JOB: "kinds.jobs",
  TIME_OFF_POLICY: "kinds.timeOffPolicies",
  ROLE: "kinds.roles",
  HUB_PAGE: "kinds.hubPages",
  HUB_POST: "kinds.hubPosts",
} as const satisfies Record<SearchKind, string>;

/**
 * Where a hit opens. Departments, teams and jobs have no page of their own — they open on their
 * canvas or catalogue, where the reader finds them again by name.
 */
export const searchItemHref = (
  kind: SearchKind,
  item: SearchItem,
  context?: { skillsFieldId?: string | null },
): string | null => {
  switch (kind) {
    case "PEOPLE":
      return `/organization/people/${item.id}/personal`;
    case "SKILL":
      return context?.skillsFieldId ? peopleBySkillHref(context.skillsFieldId, item.id) : null;
    case "DEPARTMENT":
      return `/settings/general/departments/${item.id}`;
    case "TEAM":
      return `/settings/general/teams/${item.id}`;
    case "OFFICE":
      return `/settings/general/offices/${item.id}`;
    case "LEGAL_ENTITY":
      return `/settings/general/legal-entities/${item.id}`;
    case "JOB":
      return "/settings/general/job-catalog";
    case "TIME_OFF_POLICY":
      return item.parentId ? `/settings/time/leave-type/${item.parentId}/policies/${item.id}` : null;
    case "ROLE":
      return `/settings/people/roles/${item.id}`;
    case "HUB_PAGE":
      return `/hub/handbook/${item.id}`;
    case "HUB_POST":
      return postHref(item.id);
  }
};
