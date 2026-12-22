import type { Team, TeamPerson } from "@/models/teams";
import { findTeams, membersByTeam } from "./teamList";

const team = (id: string, name: string) => ({ id, name }) as Team;
const person = (id: string, firstName: string, teamIds: string[], preferredName: string | null = null) =>
  ({ id, firstName, lastName: "Berg", preferredName, email: "", teamIds }) as unknown as TeamPerson;

describe("finding a team", () => {
  const teams = [team("p", "Payments squad"), team("f", "First aid")];
  const members = membersByTeam([person("1", "Samira", ["p", "f"]), person("2", "William", ["f"], "Bill")]);

  it("finds by the team's own name", () => {
    expect(findTeams(teams, members, "pay").map((one) => one.team.id)).toEqual(["p"]);
  });

  it("finds every team somebody is in, and says who it was", () => {
    const found = findTeams(teams, members, " samira ");
    expect(found.map((one) => one.team.id)).toEqual(["p", "f"]);
    expect([...found[0].people]).toEqual(["1"]);
  });

  it("knows a person by either name", () => {
    expect(findTeams(teams, members, "bill berg").map((one) => one.team.id)).toEqual(["f"]);
    expect(findTeams(teams, members, "william").map((one) => one.team.id)).toEqual(["f"]);
  });

  it("marks nobody while nothing is searched for", () => {
    expect(findTeams(teams, members, "").every((one) => one.people.size === 0)).toBe(true);
  });
});
