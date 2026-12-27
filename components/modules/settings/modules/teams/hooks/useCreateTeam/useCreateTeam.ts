import { createTeamAction } from "@/components/modules/settings/modules/teams/actions/createTeamAction/createTeamAction";
import { useUnitMutation } from "@/components/modules/settings/shared/unitLifecycle";

export const useCreateTeam = () => useUnitMutation("teams", { send: createTeamAction });
