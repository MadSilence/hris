"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ArrowReloadHorizontalIcon, Copy01Icon } from "@hugeicons/core-free-icons";
import { toast } from "sonner";
import { Icon } from "@/components/desact/icon";
import { copyText } from "@/lib/clipboard";
import { showError } from "@/lib/errors/errorToast";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";

/** Copy · Ask again, under an answer. Nothing rates an answer: no rating would be kept anywhere. */
export const AnswerActions: React.FC<{ text: string; onAskAgain?: () => void }> = ({ text, onAskAgain }) => {
  const t = useTranslations("assistant.message");
  const tCommon = useTranslations("common");
  const copy = async () => {
    if (await copyText(text)) toast(t("copied"));
    else showError(new Error(tCommon("states.copyFailed")));
  };
  const action = (label: string, icon: Parameters<typeof Icon>[0]["icon"], onClick: () => void) => (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={label}
          onClick={onClick}
          className="flex size-8 items-center justify-center rounded-control text-tertiary outline-none hover:bg-mist hover:text-primary focus-visible:shadow-focus"
        >
          <Icon icon={icon} size="sm" />
        </button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
  return (
    <div className="-ml-2 flex items-center gap-0.5">
      {action(t("copy"), Copy01Icon, () => void copy())}
      {onAskAgain && action(t("askAgain"), ArrowReloadHorizontalIcon, onAskAgain)}
    </div>
  );
};
