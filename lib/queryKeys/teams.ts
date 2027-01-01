import { UNIT_LIST } from "./units";

export const teamQueryKeys = {
  list: () => [UNIT_LIST.teams, "list"] as const,
  people: () => [UNIT_LIST.teams, "people"] as const,
};
