import * as React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/desact/avatar";
import { cn } from "@/lib/cn";
import { displayName, initialsOf, type NameParts } from "@/models/user/personName";

export type LinePerson = NameParts & { id: string; avatarUrl?: string | null };

const Face: React.FC<{ name: string; avatarUrl?: string | null; className?: string }> = ({ name, avatarUrl, className }) => (
  <Avatar className={cn("size-6 shrink-0", className)}>
    {avatarUrl ? <AvatarImage src={avatarUrl} alt="" /> : null}
    <AvatarFallback name={name}>{initialsOf(name)}</AvatarFallback>
  </Avatar>
);

/** A person's picture, or their initials. */
export const PersonFace: React.FC<{ person: LinePerson; className?: string }> = ({ person, className }) => (
  <Face name={displayName(person)} avatarUrl={person.avatarUrl} className={className} />
);

const FACES = 4;

/** A few faces and how many more there are. The ones to notice come first, ringed. */
export const PeopleFaces: React.FC<{
  people: { id: string; name: string; avatarUrl?: string | null }[];
  /** Everybody, those with no face here included. */
  count: number;
  ringed?: ReadonlySet<string>;
}> = ({ people, count, ringed }) => {
  const isRinged = (one: { id: string }) => ringed?.has(one.id) ?? false;
  const shown = [...people.filter(isRinged), ...people.filter((one) => !isRinged(one))].slice(0, FACES);
  return (
    <span aria-hidden className="flex shrink-0">
      {shown.map((one, index) => (
        <Face
          key={one.id}
          name={one.name}
          avatarUrl={one.avatarUrl}
          className={cn(index > 0 && "-ml-1", isRinged(one) ? "relative z-1 ring-2 ring-accent" : "ring-2 ring-card")}
        />
      ))}
      {shown.length > 0 && count > shown.length && (
        <span className="-ml-1 flex size-6 items-center justify-center rounded-pill bg-mist text-micro text-secondary ring-2 ring-card">
          +{count - shown.length}
        </span>
      )}
    </span>
  );
};

/** A face and a name that do nothing by themselves: the row around them is what opens. */
export const PersonLine: React.FC<{ person: LinePerson; className?: string }> = ({ person, className }) => (
  <span className={cn("flex min-w-0 items-center gap-2 text-secondary", className)}>
    <PersonFace person={person} />
    <span className="truncate">{displayName(person)}</span>
  </span>
);
