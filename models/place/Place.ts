/** Every part is optional; `country` is an ISO code. */
export type PlaceAddress = {
  country?: string | null;
  city?: string | null;
  street?: string | null;
  building?: string | null;
  postCode?: string | null;
};

/** What an office and a legal entity have in common. */
export type Place = PlaceAddress & {
  id: string;
  name: string;
  isSystem: boolean;
  archived: boolean;
  archivedAt?: string | null;
  archivedByName?: string | null;
  assignedUsersCount?: number;
  /** The row version the form sends back, so a save over someone else's change is refused. */
  version?: number;
};

/** A person a place names: its manager, its signer. */
export type PlacePerson = {
  id: string;
  firstName?: string | null;
  lastName?: string | null;
  preferredName?: string | null;
  avatarUrl?: string | null;
};
