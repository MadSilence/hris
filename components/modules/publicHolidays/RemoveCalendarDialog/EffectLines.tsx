"use client";

import type { FC, ReactNode } from "react";
import { Icon, type IconSvgElement } from "@/components/desact/icon";

export type Effect = { id: string; icon: IconSvgElement; text: ReactNode };

/** What an action touches, one line each. */
export const EffectLines: FC<{ effects: Effect[] }> = ({ effects }) => (
  <ul className="flex flex-col gap-3">
    {effects.map(({ id, icon, text }) => (
      <li key={id} className="flex items-start gap-3 text-body text-secondary">
        <Icon icon={icon} className="mt-px size-[18px] shrink-0 text-accent-text" />
        <span className="min-w-0 break-words">{text}</span>
      </li>
    ))}
  </ul>
);

/** The figure or the name a line is about. */
export const strong = (chunks: ReactNode) => <span className="font-semibold text-primary">{chunks}</span>;

export const EffectLinesSkeleton: FC<{ lines?: number }> = ({ lines = 3 }) => (
  <div aria-hidden className="flex flex-col gap-3">
    {Array.from({ length: lines }, (_, line) => (
      <span key={line} className="shimmer block h-5 w-4/5 rounded-control bg-mist" />
    ))}
  </div>
);
