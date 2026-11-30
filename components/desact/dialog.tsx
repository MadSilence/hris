"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Cancel01Icon } from "@hugeicons/core-free-icons";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";
import { Icon } from "./icon";

/*
 * A dialog (SPEC § 13.7): a short, blocking task. Radius 20, the level-3 shadow, 24 px of padding, over the
 * Ink scrim. Three widths — `sm` 400 (a confirmation), `md` 560 (a form, the default), `lg` 800 (a complex
 * picker). It fades in and does not animate out (the reason is in styles/globals.css).
 *
 * `frame="simple"` is the simple window of RULES-2026-11-30 § 10 (drawn first as "Request time off", profile-time-off
 * Q13): 520 wide, radius 24, 32 inside, no gap of its own (the content spaces itself), scrolling inside the window when
 * it is taller, and its `DialogTitle` in Inter Tight 22/30 600 −0.015em (`text-dialog-title`). A wider simple window
 * passes its own `sm:max-w-[…]` (the request in full, 680).
 */
const DialogFrameContext = React.createContext<"default" | "simple">("default");
function Dialog({ ...props }: React.ComponentProps<typeof DialogPrimitive.Root>) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />;
}

function DialogTrigger({ ...props }: React.ComponentProps<typeof DialogPrimitive.Trigger>) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />;
}

function DialogPortal({ ...props }: React.ComponentProps<typeof DialogPrimitive.Portal>) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />;
}

function DialogClose({ ...props }: React.ComponentProps<typeof DialogPrimitive.Close>) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />;
}

const DialogOverlay = React.forwardRef<
  React.ElementRef<typeof DialogPrimitive.Overlay>,
  React.ComponentPropsWithoutRef<typeof DialogPrimitive.Overlay>
>(({ className, ...props }, ref) => (
  <DialogPrimitive.Overlay
    ref={ref}
    data-slot="dialog-overlay"
    data-motion="dialog"
    className={cn("fixed inset-0 z-50 bg-scrim", className)}
    {...props}
  />
));
DialogOverlay.displayName = DialogPrimitive.Overlay.displayName;

export const dialogWidths = {
  sm: "sm:max-w-(--dialog-sm)",
  md: "sm:max-w-(--dialog-md)",
  lg: "sm:max-w-(--dialog-lg)",
} as const;

type DialogContentProps = React.ComponentPropsWithoutRef<typeof DialogPrimitive.Content> & {
  hideClose?: boolean;
  size?: keyof typeof dialogWidths;
  /** `simple`: the simple window — 520 / radius 24 / padding 32, the 22/30 title (RULES-2026-11-30 § 10). */
  frame?: "default" | "simple";
};

const SIMPLE_FRAME = "max-h-[calc(100vh-2rem)] gap-0 overflow-y-auto rounded-simple-dialog p-8 sm:max-w-[520px]";

const DialogContent = React.forwardRef<React.ElementRef<typeof DialogPrimitive.Content>, DialogContentProps>(
  ({ className, children, hideClose, size = "md", frame = "default", ...props }, ref) => (
    <DialogFrameContext.Provider value={frame}>
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Content
        ref={ref}
        data-slot="dialog-content"
        data-motion="dialog"
        className={cn(
          "fixed top-1/2 left-1/2 z-50 grid w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-6",
          "rounded-panel bg-overlay p-6 text-primary shadow-dialog",
          // The panel is not a control: when Radix moves focus to it (on open, or when the focused field leaves), the
          // global focus outline drew an accent frame round the whole dialog (the designers' login fix P2).
          "outline-none focus:outline-none focus-visible:outline-none",
          dialogWidths[size],
          frame === "simple" && SIMPLE_FRAME,
          className,
        )}
        {...props}
      >
        {children}
        {!hideClose && (
          <DialogPrimitive.Close
            className="absolute top-4 right-4 inline-flex size-8 items-center justify-center rounded-control text-tertiary transition-colors duration-(--duration-hover) hover:bg-mist hover:text-primary disabled:pointer-events-none"
          >
            <Icon icon={Cancel01Icon} />
            <CloseLabel />
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPortal>
    </DialogFrameContext.Provider>
  ),
);
DialogContent.displayName = DialogPrimitive.Content.displayName;

function CloseLabel() {
  const t = useTranslations("common");
  return <span className="sr-only">{t("actions.close")}</span>;
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="dialog-header" className={cn("flex flex-col gap-2 pr-8 text-left", className)} {...props} />;
}

function DialogFooter({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn("flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className)}
      {...props}
    />
  );
}

function DialogTitle({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Title>) {
  const frame = React.useContext(DialogFrameContext);
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn(frame === "simple" ? "text-dialog-title" : "text-section-title", "text-primary", className)}
      {...props}
    />
  );
}

function DialogDescription({ className, ...props }: React.ComponentProps<typeof DialogPrimitive.Description>) {
  return (
    <DialogPrimitive.Description data-slot="dialog-description" className={cn("text-body text-secondary", className)} {...props} />
  );
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
};
