import type { DetailsRequestPayload } from "@/models/profileChanges";
import { hrisProfileChangesClient } from "./hrisProfileChangesClient";

/** Changes of a profile that wait for approval, and asking people to fill in their details. */
class HrisProfileChangesService {
  public of = (userId: string) => hrisProfileChangesClient.of(userId);
  public approve = (ids: string[]) => hrisProfileChangesClient.approve(ids);
  public decline = (ids: string[], comment: string | null) => hrisProfileChangesClient.decline(ids, comment);
  public takeBack = (id: string) => hrisProfileChangesClient.takeBack(id);
  public choices = (userIds: string[]) => hrisProfileChangesClient.choices(userIds);
  public ask = (payload: DetailsRequestPayload) => hrisProfileChangesClient.ask(payload);
  public mine = () => hrisProfileChangesClient.mine();
}

export const hrisProfileChangesService = new HrisProfileChangesService();
