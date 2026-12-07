import "server-only";
import { hrisApiUsersService } from "@/api/modules/users/services/hrisUsersService";

export async function getUserServer(id: string) {
  return hrisApiUsersService.getUser(id);
}
