"use client";

import * as React from "react";
import { Toaster as Sonner, type ToasterProps } from "sonner";
import { useTranslations } from "next-intl";
import {
  Alert02Icon,
  Cancel01Icon,
  CancelCircleIcon,
  CheckmarkCircle02Icon,
  InformationCircleIcon,
} from "@hugeicons/core-free-icons";

import { OverDialogs } from "./beside-dialogs";
import { Icon } from "./icon";
import { NodRing } from "./nod";

/*
 * Toasts: at most one text action (Undo, Retry); bottom left, five seconds. Past tense, at most six words.
 * One line that hugs its words — icon · text · the action right after the text · × — so the action reads as part of
 * the sentence, not a button floating at the far edge.
 */
// The region and close labels are sonner's English defaults otherwise ("Notifications alt+T", "Close toast").
const Toaster = ({ ...props }: ToasterProps) => {
  const t = useTranslations("common");
  return (
    <OverDialogs>
      <Sonner
        containerAriaLabel={t("toast.region")}
        theme="light"
        position="bottom-left"
        duration={5000}
        // The list's own width is the ceiling a toast hugs its words within; sonner's 356 cuts a name and its verb.
        style={{ "--width": "420px" } as React.CSSProperties}
        closeButton
        icons={{
          success: <Icon icon={CheckmarkCircle02Icon} className="text-status-approved-icon" />,
          error: <Icon icon={CancelCircleIcon} className="text-status-declined-icon" />,
          warning: <Icon icon={Alert02Icon} className="text-status-pending-icon" />,
          info: <Icon icon={InformationCircleIcon} className="text-status-info-icon" />,
          loading: <NodRing size="sm" label="" />,
          close: <Icon icon={Cancel01Icon} size="sm" />,
        }}
        toastOptions={{
          closeButtonAriaLabel: t("toast.close"),
          unstyled: true,
          classNames: {
            toast:
              "group flex !w-fit items-start gap-2.5 rounded-popover border border-divider bg-overlay py-3 pr-1.5 pl-3 text-body text-primary shadow-popover",
            content: "min-w-0",
            title: "font-medium",
            description: "mt-1 text-hint text-tertiary select-all",
            icon: "mt-px",
            actionButton:
              "-my-1 shrink-0 rounded-control px-2 py-1 text-body font-medium text-accent-text hover:bg-accent-subtle",
            cancelButton: "shrink-0 rounded-control px-2 py-1 text-body text-secondary hover:bg-mist",
            closeButton:
              "!static order-last -my-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-control !border-0 !bg-transparent !transform-none text-tertiary hover:!bg-mist hover:text-primary",
          },
        }}
        {...props}
      />
    </OverDialogs>
  );
};

export { Toaster };
