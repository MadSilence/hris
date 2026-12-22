import type { Place, PlacePerson } from "@/models/place";

export type Office = Place & {
  email?: string | null;
  phone?: string | null;
  /** At most one office is; it comes first in every list. */
  headquarters: boolean;
  managerUserId?: string | null;
  manager?: PlacePerson | null;
};
