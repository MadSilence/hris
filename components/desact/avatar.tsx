"use client";

import * as React from "react";
import * as AvatarPrimitive from "@radix-ui/react-avatar";

import { cn } from "@/lib/cn";
import { avatarColor, TAG_CLASSES } from "@/lib/theme/tags";

/*
 * Avatars are round. Without a photo, initials on a soft tag colour chosen by a stable hash of the name — never the
 * accent, never a silhouette. The size comes from the caller; the initials scale with the avatar (it is a size
 * container), so a caller never sets their size.
 */
function Avatar({ className, ...props }: React.ComponentProps<typeof AvatarPrimitive.Root>) {
  return (
    <AvatarPrimitive.Root
      data-slot="avatar"
      className={cn("@container relative flex size-10 shrink-0 overflow-hidden rounded-pill", className)}
      {...props}
    />
  );
}

function AvatarImage({ className, ...props }: React.ComponentProps<typeof AvatarPrimitive.Image>) {
  return (
    <AvatarPrimitive.Image data-slot="avatar-image" className={cn("aspect-square size-full object-cover", className)} {...props} />
  );
}

type AvatarFallbackProps = React.ComponentProps<typeof AvatarPrimitive.Fallback> & {
  /** The person's full name; it picks the colour. Without it the initials sit on gray. */
  name?: string | null;
};

function AvatarFallback({ className, name, ...props }: AvatarFallbackProps) {
  const tone = TAG_CLASSES[name ? avatarColor(name) : "gray"].chip;
  return (
    <AvatarPrimitive.Fallback
      data-slot="avatar-fallback"
      className={cn("flex size-full items-center justify-center rounded-pill text-initials select-none", tone, className)}
      {...props}
    />
  );
}

export { Avatar, AvatarImage, AvatarFallback };
