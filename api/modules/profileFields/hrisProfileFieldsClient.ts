import { hrisApiClient } from "@/api/clients/hrisApiClient/hrisApiClient";
import type { ProfileFields, ProfileFieldsRequest } from "@/models/attribute/profileFields";

class HrisProfileFieldsClient {
  private readonly PATH: string = "/profile-fields";

  public async get(): Promise<ProfileFields> {
    return hrisApiClient.get<ProfileFields>(this.PATH);
  }

  public async save(payload: ProfileFieldsRequest): Promise<ProfileFields> {
    return hrisApiClient.put<ProfileFields>(this.PATH, payload);
  }
}

export const hrisProfileFieldsClient = new HrisProfileFieldsClient();
