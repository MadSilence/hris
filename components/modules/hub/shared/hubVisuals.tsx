"use client";

import * as React from "react";
import {
  Book02Icon,
  Briefcase01Icon,
  Building03Icon,
  Calendar03Icon,
  Clock01Icon,
  Coffee02Icon,
  File01Icon,
  Globe02Icon,
  HeartCheckIcon,
  Home01Icon,
  LaptopIcon,
  Megaphone01Icon,
  Shield01Icon,
  SparklesIcon,
  UserGroupIcon,
} from "@hugeicons/core-free-icons";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/desact/avatar";
import { TAG_CLASSES, toTagColor, type TagColor } from "@/lib/theme/tags";
import { hubFileUrl, type PersonRef } from "@/models/hub";
import { cn } from "@/lib/cn";
import { SegmentedControl } from "@/components/ui/SegmentedControl";

/** The icons a section or page may carry: Hugeicons, never emoji. Stored by key; an unknown key is drawn as a page. */
export const HUB_ICONS = {
  file: File01Icon,
  book: Book02Icon,
  building: Building03Icon,
  briefcase: Briefcase01Icon,
  shield: Shield01Icon,
  heart: HeartCheckIcon,
  globe: Globe02Icon,
  home: Home01Icon,
  laptop: LaptopIcon,
  coffee: Coffee02Icon,
  calendar: Calendar03Icon,
  people: UserGroupIcon,
  megaphone: Megaphone01Icon,
  clock: Clock01Icon,
  sparkles: SparklesIcon,
} as const satisfies Record<string, IconSvgElement>;
export type HubIconKey = keyof typeof HUB_ICONS;
export const HUB_ICON_KEYS = Object.keys(HUB_ICONS) as HubIconKey[];
const isHubIconKey = (key: string | null | undefined): key is HubIconKey => Boolean(key) && Object.prototype.hasOwnProperty.call(HUB_ICONS, key as string);
export const hubIcon = (key: string | null | undefined): IconSvgElement => (isHubIconKey(key) ? HUB_ICONS[key] : File01Icon);

/** A section's colour is one of the eight tag colours. */
export const HUB_COLORS: readonly TagColor[] = ["gray", "berry", "plum", "indigo", "ocean", "teal", "cocoa", "bronze"];

const TILE_SIZES = {
  24: { box: "size-6 rounded-tag [&_svg]:size-3.5", icon: "sm" as const },
  32: { box: "size-8 rounded-tint", icon: "sm" as const },
  36: { box: "size-9 rounded-popover", icon: "sm" as const },
  40: { box: "size-10 rounded-tint", icon: "md" as const },
  44: { box: "size-11 rounded-tint", icon: "md" as const },
  48: { box: "size-12 rounded-tint", icon: "md" as const },
  52: { box: "size-[52px] rounded-card", icon: "lg" as const },
  56: { box: "size-14 rounded-card", icon: "lg" as const },
};

/** An icon on a soft tile in a tag colour. `dot` marks "to agree" on the tile's corner; `dotOn` is the card's colour around it. */
export const IconTile: React.FC<{
  icon: IconSvgElement;
  color?: string | null;
  /** Mist instead of a tag colour. */
  mist?: boolean;
  size: keyof typeof TILE_SIZES;
  dot?: boolean;
  dotOn?: "subtle" | "card";
  className?: string;
}> = ({ icon, color, mist, size, dot, dotOn = "subtle", className }) => {
  const s = TILE_SIZES[size];
  const tag = TAG_CLASSES[toTagColor(color)];
  return (
    <span className={cn("relative flex shrink-0 items-center justify-center", s.box, mist ? "bg-mist text-secondary" : tag.chip, className)}>
      <Icon icon={icon} size={s.icon} />
      {dot && (
        <span
          aria-hidden
          className={cn(
            "absolute -top-[3px] -right-[3px] size-3.5 rounded-pill border-2 bg-accent",
            dotOn === "subtle" ? "border-subtle" : "border-card",
          )}
        />
      )}
    </span>
  );
};

/** A post's cover as a thumbnail in its tile, or the megaphone on Mist — posts have no type. */
export const PostTile: React.FC<{ coverFileId: string | null; size: 48 | 56; alt: string; className?: string }> = ({ coverFileId, size, alt, className }) =>
  coverFileId ? (
    // eslint-disable-next-line @next/next/no-img-element -- a session-bound hub file
    <img src={hubFileUrl(coverFileId)} alt={alt} className={cn("shrink-0 object-cover", size === 48 ? "size-12 rounded-tint" : "size-14 rounded-card", className)} />
  ) : (
    <span className={cn("flex shrink-0 items-center justify-center bg-mist text-secondary", size === 48 ? "size-12 rounded-tint" : "size-14 rounded-card", className)}>
      <Icon icon={Megaphone01Icon} size="md" />
    </span>
  );

const initialsOf = (name: string) =>
  name.split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join("") || "?";

export const PersonAvatar: React.FC<{ person: Pick<PersonRef, "name" | "avatarUrl"> | null; size?: 20 | 22 | 26 | 28 | 32 | 40; className?: string }> = ({
  person,
  size = 22,
  className,
}) => {
  const name = person?.name ?? "";
  const box = { 20: "size-5", 22: "size-[22px]", 26: "size-[26px]", 28: "size-7", 32: "size-8", 40: "size-10" }[size];
  return (
    <Avatar className={cn(box, "shrink-0", className)}>
      {person?.avatarUrl && <AvatarImage src={person.avatarUrl} alt="" />}
      <AvatarFallback name={name}>
        {initialsOf(name)}
      </AvatarFallback>
    </Avatar>
  );
};

/** A progress bar: accent on Mist. */
export const ProgressBar: React.FC<{ value: number; max: number; className?: string; label?: string }> = ({ value, max, className, label }) => {
  const share = max > 0 ? Math.min(100, Math.round((value / max) * 100)) : 0;
  return (
    <span
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      aria-label={label}
      className={cn("block h-1.5 overflow-hidden rounded-pill bg-mist", className)}
    >
      <span className="block h-full rounded-pill bg-accent" style={{ width: `${share}%` }} />
    </span>
  );
};

/** The hub's segmented control, hugging its content with nothing between segments. The shared default is not the hub's to change. */
export function HubSegmented<T extends string>(props: Omit<React.ComponentProps<typeof SegmentedControl<T>>, "fill">) {
  return <SegmentedControl<T> {...props} fill={false} className={cn("w-fit gap-0 [&>button]:rounded-tag", props.className)} />;
}
