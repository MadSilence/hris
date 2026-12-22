import type { PlaceAddress } from "@/models/place";

export type CreateLegalEntityRequest = PlaceAddress & {
  name: string;
  registrationNumber?: string;
  taxId?: string;
  registeredOn?: string;
};
