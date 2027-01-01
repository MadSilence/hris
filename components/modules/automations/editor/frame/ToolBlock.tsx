"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Clock01Icon, Layers01Icon, AiMagicIcon, AddSquareIcon, UserGroupIcon } from "@hugeicons/core-free-icons";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { ToolWindow, ToolWindowBody } from "@/components/ui/ToolWindow";
import { cn } from "@/lib/cn";

/** The windows of the left: the five tools, and what opens there without a button of its own. */
export type ToolId = "ai" | "add" | "who" | "runs" | "versions" | "trigger" | "test";
export type BlockTool = Extract<ToolId, "ai" | "add" | "who" | "runs" | "versions">;

const TOOLS: { id: BlockTool; icon: IconSvgElement }[] = [
  { id: "ai", icon: AiMagicIcon },
  { id: "add", icon: AddSquareIcon },
  { id: "who", icon: UserGroupIcon },
  { id: "runs", icon: Clock01Icon },
  { id: "versions", icon: Layers01Icon },
];

/**
 * The canvas tool block, floating top left. In read mode noddo AI and Add a step are hidden. The open tool's button is
 * pressed.
 */
export const ToolBlock: React.FC<{
  open: ToolId | null;
  readOnly: boolean;
  disabled?: Partial<Record<BlockTool, boolean>>;
  onToggle: (tool: BlockTool) => void;
}> = ({ open, readOnly, disabled = {}, onToggle }) => {
  const t = useTranslations("automationsEditor");
  const tools = readOnly ? TOOLS.filter((tool) => tool.id !== "ai" && tool.id !== "add") : TOOLS;
  return (
    <div
      role="toolbar"
      aria-orientation="vertical"
      aria-label={t("tools.label")}
      className={cn(
        "flex w-[52px] flex-col gap-2 rounded-card border border-divider bg-card p-1.5 shadow-raised",
        open !== null && "rounded-r-none shadow-dialog",
      )}
    >
      {tools.map((tool) => {
        const pressed = open === tool.id || (tool.id === "add" && open === "trigger");
        return (
          <Tooltip key={tool.id}>
            <TooltipTrigger asChild>
              <button
                type="button"
                aria-label={t(`tools.${tool.id}.title`)}
                aria-pressed={pressed}
                disabled={disabled[tool.id]}
                onClick={() => onToggle(tool.id)}
                className={cn(
                  "flex size-10 items-center justify-center rounded-control text-secondary outline-none transition-colors duration-(--duration-hover)",
                  "hover:bg-mist hover:text-primary focus-visible:shadow-focus disabled:text-disabled disabled:hover:bg-card",
                  pressed && "bg-accent-muted text-accent-text hover:bg-accent-muted hover:text-accent-text",
                )}
              >
                <Icon icon={tool.icon} />
              </button>
            </TooltipTrigger>
            <TooltipContent side="right" className="max-w-56">
              <span className="block font-medium">{t(`tools.${tool.id}.title`)}</span>
              <span className="block">{t(`tools.${tool.id}.hint`)}</span>
            </TooltipContent>
          </Tooltip>
        );
      })}
    </div>
  );
};

/** A tool's window with a body that scrolls; `footer` is pinned under it (Add a step's hint, noddo AI's box). */
export const ToolWindowFrame: React.FC<{
  title: string;
  width: 320 | 400;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
  /** The body's own padding; Add a step and noddo AI lay out their own. */
  bodyClassName?: string;
}> = ({ title, width, onClose, children, footer, bodyClassName }) => {
  const t = useTranslations("automationsEditor");
  return (
    <ToolWindow title={title} aria-label={title} width={width} closeLabel={t("tools.close")} onClose={onClose}>
      <ToolWindowBody className={bodyClassName}>{children}</ToolWindowBody>
      {footer}
    </ToolWindow>
  );
};
