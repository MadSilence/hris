import type { TeamDTO } from "@/api/modules/teams/dto";
import type { Team } from "@/models/teams";

export class TeamMapper {
  public mapDTO(dto: TeamDTO): Team {
    return {
      // Spread the DTO: a field listed by hand is silently lost when the backend adds one.
      ...dto,
      description: dto.about,
      leadId: dto.leadUserId,
      memberCount: dto.membersCount,
      archivedAt: dto.archivedAt ?? null,
      lead: dto.lead ?? null,
    };
  }

  public mapDTOs(dtos: TeamDTO[]): Team[] {
    return dtos.map((dto) => this.mapDTO(dto));
  }
}

export const teamMapper = new TeamMapper();
