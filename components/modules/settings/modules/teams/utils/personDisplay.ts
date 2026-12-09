import { displayName } from "@/models/user/personName";

type NameParts = {
  firstName: string | null;
  lastName: string | null;
  email: string;
};

export function personDisplayName(person: NameParts): string {
  return displayName(person) || person.email;
}

export function personInitials(person: NameParts): string {
  const first = (person.firstName ?? "").trim();
  const last = (person.lastName ?? "").trim();
  const fromParts = (first ? first[0] : "") + (last ? last[0] : "");
  return (fromParts || person.email.slice(0, 2)).toUpperCase();
}
