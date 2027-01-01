"use client";

import * as React from "react";
import {
  AiMagicIcon,
  Calendar03Icon,
  ChartHistogramIcon,
  CheckListIcon,
  Clock01Icon,
  File01Icon,
  FlashIcon,
  Home01Icon,
  InboxIcon,
  Megaphone01Icon,
  Money03Icon,
  Settings01Icon,
  StarIcon,
  Task01Icon,
  UserGroupIcon,
  UserIcon,
  WorkflowSquare03Icon,
} from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";
import type { ChatOrigin } from "@/models/assistant";

/** The sidebar's icon for each tab, so a chat shows where it was started. */
const ICONS: Record<ChatOrigin, Parameters<typeof Icon>[0]["icon"]> = {
  chat: AiMagicIcon,
  home: Home01Icon,
  people: UserGroupIcon,
  profile: UserIcon,
  calendar: Calendar03Icon,
  attendance: Clock01Icon,
  salary: Money03Icon,
  documents: File01Icon,
  forms: Task01Icon,
  hub: Megaphone01Icon,
  lifecycle: WorkflowSquare03Icon,
  reviews: StarIcon,
  reports: ChartHistogramIcon,
  agents: FlashIcon,
  tasks: CheckListIcon,
  inbox: InboxIcon,
  settings: Settings01Icon,
};

/** A chat's mark: its tab's icon in a small circle; a chat started in Chat has the bare spark. */
export const TabIcon: React.FC<{ origin: ChatOrigin; active?: boolean; className?: string }> = ({ origin, active, className }) =>
  origin === "chat" ? (
    <span aria-hidden className={cn("flex size-6 shrink-0 items-center justify-center", className)}>
      <Icon icon={AiMagicIcon} size="sm" className="text-accent" />
    </span>
  ) : (
    <span
      aria-hidden
      className={cn("flex size-6 shrink-0 items-center justify-center rounded-pill", active ? "bg-card" : "bg-accent-subtle", className)}
    >
      <Icon icon={ICONS[origin]} size="sm" className="size-3.5 text-accent" />
    </span>
  );
