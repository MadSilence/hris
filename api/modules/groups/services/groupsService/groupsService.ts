import { hrisGroupsClient } from "@/api/modules/groups/clients";
import { groupMapper } from "@/api/modules/groups/mappers/groupMapper";
import type { AttributeGroup } from "@/models/attribute/AttributeGroup";
import type { GroupDeleteImpact } from "@/models/attribute/DeleteImpact";

export class GroupsService {
  public async getGroups(): Promise<AttributeGroup[]> {
    const response = await hrisGroupsClient.getGroups();
    return response.map((group) => groupMapper.mapGroupDtoToGroup(group));
  }

  public async getGroupImpact(id: string): Promise<GroupDeleteImpact> {
    return hrisGroupsClient.getGroupImpact(id);
  }
}

export const groupsService = new GroupsService();
