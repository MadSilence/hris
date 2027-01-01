"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { AiMagicIcon, ArrowRight02Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import { cn } from "@/lib/cn";
import { useAssistant } from "@/components/providers/AssistantContext";
import { hintMark } from "@/components/modules/hints";

/** "⌘J" on Apple machines, "Ctrl J" elsewhere — read after mount, so the server's render agrees. */
const useAskShortcutLabel = () => {
  const t = useTranslations("assistant.tab");
  const [apple, setApple] = React.useState(false);
  React.useEffect(() => setApple(/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)), []);
  return apple ? t("shortcutMac") : t("shortcutPc");
};

/**
 * The tab on the window's right edge: opens noddo beside any page; while open it rides the panel's edge and closes it.
 * Not on the Chat screen, which is all AI, nor on the editor's canvas, which has its own.
 */
export const AiEdgeTab: React.FC<{ className?: string }> = ({ className }) => {
  const t = useTranslations("assistant.tab");
  const { open, toggle } = useAssistant();
  const shortcut = useAskShortcutLabel();
  const label = open ? t("hide") : t("open");

  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          {...hintMark("noddo-ai")}
          aria-label={label}
          aria-expanded={open}
          aria-keyshortcuts="Control+J Meta+J"
          onClick={toggle}
          className={cn(
            "flex h-20 w-[30px] items-center justify-center rounded-l-pill border border-r-0 shadow-edge-tab outline-none focus-visible:shadow-focus",
            open
              ? "border-accent-muted bg-accent-subtle text-accent hover:bg-accent-muted"
              : "border-divider bg-card text-accent-text hover:bg-accent-subtle",
            className,
          )}
        >
          <Icon icon={open ? ArrowRight02Icon : AiMagicIcon} size="sm" className={cn(open ? "size-4" : "size-[18px]")} />
        </button>
      </TooltipTrigger>
      <TooltipContent side="left">
        {label} <kbd className="ml-1 font-sans text-tertiary">{shortcut}</kbd>
      </TooltipContent>
    </Tooltip>
  );
};
