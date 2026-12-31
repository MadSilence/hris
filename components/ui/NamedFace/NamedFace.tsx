"use client";

import * as React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/desact/avatar";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { cn } from "@/lib/cn";
import { initialsOf } from "@/models/user/personName";

/** A face; hovering it shows the full name and, when known, what the person does (a light tooltip). */
export const NamedFace: React.FC<{
  name: string;
  avatarUrl?: string | null;
  detail?: string | null;
  size?: 20 | 22 | 24 | 26 | 28 | 32 | 36 | 44 | 48 | 64;
  className?: string;
}> = ({ name, avatarUrl, detail, size = 28, className }) => (
  <Tooltip>
    <TooltipTrigger asChild>
      <Avatar
        className={cn(
          "shrink-0 ring-2 ring-card",
          size === 20 && "size-5",
          size === 22 && "size-[22px]",
          size === 24 && "size-6",
          size === 26 && "size-[26px]",
          size === 28 && "size-7",
          size === 32 && "size-8",
          size === 36 && "size-9",
          size === 44 && "size-11",
          size === 48 && "size-12",
          size === 64 && "size-16",
          className,
        )}
      >
        {avatarUrl && <AvatarImage src={avatarUrl} alt="" />}
        {/* One rule for initials: the tint by the name, 600 at a third of the size — `AvatarFallback`'s own. */}
        <AvatarFallback name={name}>
          {initialsOf(name)}
        </AvatarFallback>
      </Avatar>
    </TooltipTrigger>
    <TooltipContent title={name}>{detail}</TooltipContent>
  </Tooltip>
);
