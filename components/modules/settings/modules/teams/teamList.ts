import type { Team, TeamPerson } from "@/models/teams";
import { displayName, legalName } from "@/models/user/personName";

export const TEAMS_HREF = "/settings/general/teams";

/**
 * Active people only, as the team's own count is: a joiner can be added before they start, and shows once they do. With no
 * status to read, the server has left out everybody else already.
 */
export const membersByTeam = (people: TeamPerson[]): Map<string, TeamPerson[]> => {
  const out = new Map<string, TeamPerson[]>();
  for (const person of people) {
    if (person.status !== null && person.status !== "ACTIVE") continue;
    for (const id of person.teamIds) out.set(id, [...(out.get(id) ?? []), person]);
  }
  return out;
};

/** Somebody who may be put in a team: a joiner ahead of their first day too, a person who left not. */
export const mayJoin = (person: TeamPerson): boolean => person.status !== "ARCHIVED";

/** Both the name a person goes by and the one in their documents: a colleague may know either. */
export const isCalled = (person: TeamPerson, words: string): boolean =>
  [displayName(person), legalName(person)].some((name) => name.toLowerCase().includes(words));

/** The teams a search finds, by their own name or by somebody in them, and who that was. */
export const findTeams = (
  teams: Team[],
  members: Map<string, TeamPerson[]>,
  query: string,
): { team: Team; people: ReadonlySet<string> }[] => {
  const words = query.trim().toLowerCase();
  return teams.flatMap((team) => {
    const people = new Set(
      words ? (members.get(team.id) ?? []).filter((one) => isCalled(one, words)).map((one) => one.id) : [],
    );
    return !words || people.size > 0 || team.name.toLowerCase().includes(words) ? [{ team, people }] : [];
  });
};
