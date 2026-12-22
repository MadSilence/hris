import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type { AttributeGroupDTO } from "@/api/modules/groups/dto";
import type { GroupDeleteImpact } from "@/models/attribute/DeleteImpact";

class HrisGroupsClient {
  private readonly BASE_PATH: string = "/groups";

  public async getGroups(): Promise<AttributeGroupDTO[]> {
    return hrisApiClient.get<AttributeGroupDTO[]>(this.BASE_PATH);
  }

  public async getGroupImpact(id: string): Promise<GroupDeleteImpact> {
    return hrisApiClient.get<GroupDeleteImpact>(`${this.BASE_PATH}/${id}/delete-impact`);
  }
}

export const hrisGroupsClient = new HrisGroupsClient();
