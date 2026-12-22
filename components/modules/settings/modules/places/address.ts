import type { PlaceAddress } from "@/models/place";

const words = (...parts: (string | null | undefined)[]) => parts.filter(Boolean).join(" ");

/** "Gedimino pr. 20, 01103 Vilnius", and the country's name after it where it is given. */
export const addressLine = (place: PlaceAddress, country?: string): string =>
  [words(place.street, place.building), words(place.postCode, place.city), country].filter(Boolean).join(", ");

export type AddressValues = Record<keyof PlaceAddress, string>;

export const NO_ADDRESS: AddressValues = { country: "", city: "", street: "", building: "", postCode: "" };

export const addressValues = (place: PlaceAddress): AddressValues => ({
  country: place.country ?? "",
  city: place.city ?? "",
  street: place.street ?? "",
  building: place.building ?? "",
  postCode: place.postCode ?? "",
});
