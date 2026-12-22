import * as React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/desact/avatar";
import { cn } from "@/lib/cn";
import { displayName, givenName, type NameParts } from "@/models/user/personName";

export type LinePerson = NameParts & { id: string; avatarUrl?: string | null };

/** A person's picture, or their initials. */
export const PersonFace: React.FC<{ person: LinePerson; className?: string }> = ({ person, className }) => (
  <Avatar className={cn("size-6 shrink-0", className)}>
    {person.avatarUrl ? <AvatarImage src={person.avatarUrl} alt="" /> : null}
    <AvatarFallback name={displayName(person)}>
      {`${givenName(person)[0] ?? ""}${person.lastName?.trim()[0] ?? ""}`.toUpperCase()}
    </AvatarFallback>
  </Avatar>
);

/** A face and a name that do nothing by themselves: the row around them is what opens. */
export const PersonLine: React.FC<{ person: LinePerson; className?: string }> = ({ person, className }) => (
  <span className={cn("flex min-w-0 items-center gap-2 text-secondary", className)}>
    <PersonFace person={person} />
    <span className="truncate">{displayName(person)}</span>
  </span>
);
