import { UNIT_LIST } from "@/components/modules/settings/shared/unitLifecycle";

export const teamQueryKeys = {
  list: () => [UNIT_LIST.teams, "list"] as const,
  people: () => [UNIT_LIST.teams, "people"] as const,
};
