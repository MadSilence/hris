import { hrisProfileFieldsClient } from "@/api/modules/profileFields/hrisProfileFieldsClient";
import type { ProfileFields, ProfileFieldsRequest } from "@/models/attribute/profileFields";

class ProfileFieldsService {
  public async get(): Promise<ProfileFields> {
    return hrisProfileFieldsClient.get();
  }

  public async save(payload: ProfileFieldsRequest): Promise<ProfileFields> {
    return hrisProfileFieldsClient.save(payload);
  }
}

export const profileFieldsService = new ProfileFieldsService();
