import * as React from "react";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { cn } from "@/lib/cn";

export type DraftMapNode = { key: string; icon: IconSvgElement; label: React.ReactNode; detail?: string };

const Node: React.FC<{ node: DraftMapNode; start?: boolean }> = ({ node, start }) => (
  <span
    className={cn(
      "flex h-[34px] w-fit max-w-full items-center gap-2 rounded-tint border px-3 text-label font-normal text-tertiary shadow-raised",
      start ? "border-accent-muted bg-accent-subtle" : "border-divider bg-card",
    )}
  >
    <Icon icon={node.icon} size="sm" className={cn("shrink-0", start ? "text-accent" : "text-tertiary")} />
    <span className={cn("truncate", node.detail && "shrink-0")}>{node.label}</span>
    {node.detail && <span className="min-w-0 truncate text-hint">· {node.detail}</span>}
  </span>
);

/** A draft card's small map: what starts it in the company's tint, then each step as a chip, joined by lines. */
export const DraftMap: React.FC<{ label: string; start: DraftMapNode; steps: DraftMapNode[]; more?: string | null }> = ({
  label,
  start,
  steps,
  more,
}) => (
  <div role="list" aria-label={label} className="flex flex-col">
    <span role="listitem">
      <Node node={start} start />
    </span>
    {steps.map((step) => (
      <React.Fragment key={step.key}>
        <span aria-hidden className="ml-[22px] h-3 w-0.5 bg-strong" />
        <span role="listitem">
          <Node node={step} />
        </span>
      </React.Fragment>
    ))}
    {more && <p className="mt-2 text-hint text-tertiary">{more}</p>}
  </div>
);
