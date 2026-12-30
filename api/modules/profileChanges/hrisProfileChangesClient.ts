import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type { DetailsChoices, DetailsRequest, DetailsRequestPayload, DetailsRequestResult, ProfileChange } from "@/models/profileChanges";

class HrisProfileChangesClient {
  public of(userId: string): Promise<ProfileChange[]> {
    return hrisApiClient.get<ProfileChange[]>(`/users/${userId}/profile-changes`);
  }

  public approve(ids: string[]): Promise<void> {
    return hrisApiClient.post<void>("/profile-changes/approve", { ids });
  }

  public decline(ids: string[], comment: string | null): Promise<void> {
    return hrisApiClient.post<void>("/profile-changes/decline", { ids, comment });
  }

  public takeBack(id: string): Promise<void> {
    return hrisApiClient.post<void>(`/profile-changes/${id}/take-back`);
  }

  public choices(userIds: string[]): Promise<DetailsChoices> {
    return hrisApiClient.post<DetailsChoices>("/profile-requests/choices", { userIds });
  }

  public ask(payload: DetailsRequestPayload): Promise<DetailsRequestResult> {
    return hrisApiClient.post<DetailsRequestResult>("/profile-requests", payload);
  }

  public mine(): Promise<DetailsRequest[]> {
    return hrisApiClient.get<DetailsRequest[]>("/profile-requests/mine");
  }
}

export const hrisProfileChangesClient = new HrisProfileChangesClient();
