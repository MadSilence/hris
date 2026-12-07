import { UserDTO } from "@/api/modules/users/dto";
import { User } from "@/models/user/User";
import { resolveBackendAssetUrl } from "./resolveBackendAssetUrl";

export class UserMapper {
  public mapUserDTOtoUser(dto: UserDTO): User {
    return {
      // Spread the DTO: a field listed by hand is silently lost when the backend adds one.
      ...dto,
      avatarUrl: resolveBackendAssetUrl(dto.avatarUrl),
    };
  }
}

export const userMapper = new UserMapper();
