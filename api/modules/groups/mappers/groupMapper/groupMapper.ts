import { AttributeGroupDTO } from "@/api/modules/groups/dto/AttributeGroupDTO";
import { AttributeGroup } from "@/models/attribute/AttributeGroup";

export class GroupMapper {
  public mapGroupDtoToGroup(dto: AttributeGroupDTO): AttributeGroup {
    return {
      // Spread first: a field listed by hand drops any the backend adds later, silently.
      ...dto,
    }
  }
}

export const groupMapper = new GroupMapper();
