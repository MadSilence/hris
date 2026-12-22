import type { PlaceAddress } from "@/models/place";

/** A field left out stays as it is; a blank one is cleared. */
export type UpdateLegalEntityRequest = PlaceAddress & {
  id: string;
  name?: string;
  registrationNumber?: string;
  taxId?: string;
  registeredOn?: string;
  clearRegisteredOn?: boolean;
  defaultSignerUserId?: string;
  clearDefaultSigner?: boolean;
  defaultTemplateId?: string;
  clearDefaultTemplate?: boolean;
  /** The version the form was opened with. */
  version?: number;
};
