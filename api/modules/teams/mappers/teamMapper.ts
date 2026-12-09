import type {
  TeamDTO,
  TeamTreeNodeDTO,
} from "@/api/modules/teams/dto";
import type {
  Team,
  TeamLead,
  TeamTreeNode,
} from "@/models/teams";

export class TeamMapper {
  public mapDTO(dto: TeamDTO): Team {
    return {
      // Spread the DTO: a field listed by hand is silently lost when the backend adds one.
      ...dto,
      description: dto.about,
      leadId: dto.leadUserId,
      memberCount: dto.membersCount,
      archivedAt: null,
    };
  }

  public mapDTOs(dtos: TeamDTO[]): Team[] {
    return dtos.map((dto) => this.mapDTO(dto));
  }

  public mapTreeNodeDTO(dto: TeamTreeNodeDTO): TeamTreeNode {
    const lead: TeamLead | null = dto.lead
      ? {
          id: dto.lead.id,
          firstName: dto.lead.firstName,
          lastName: dto.lead.lastName,
          preferredName: dto.lead.preferredName,
          avatarUrl: dto.lead.avatarUrl,
        }
      : null;

    return {
      // Spread the node's own extras so later fields arrive; the team part is mapped like a flat team.
      ...dto,
      ...this.mapDTO(dto),
      lead,
      children: (dto.children ?? []).map((c) => this.mapTreeNodeDTO(c)),
    };
  }

  public mapTreeNodeDTOs(dtos: TeamTreeNodeDTO[]): TeamTreeNode[] {
    return dtos.map((dto) => this.mapTreeNodeDTO(dto));
  }
}

export const teamMapper = new TeamMapper();
