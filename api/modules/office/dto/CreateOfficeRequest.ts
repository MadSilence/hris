import type { PlaceAddress } from "@/models/place";

export type CreateOfficeRequest = PlaceAddress & {
  name: string;
  email?: string;
  phone?: string;
};
