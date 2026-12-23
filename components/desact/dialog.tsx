"use client";

import * as React from "react";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import { Cancel01Icon } from "@hugeicons/core-free-icons";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";
import { DIALOG_PLACE, useDialogBeside } from "./beside-dialogs";
import { Button, type ButtonProps } from "./button";
import { Icon } from "./icon";
import { useDialogScale } from "./useDialogScale";

/*
 * A dialog: widths `sm`, `md` (default), `lg`. It fades in and does not animate out (see styles/globals.css).
 * `frame="simple"`: no gap of its own, scrolls inside when taller. One too tall for the screen is first made smaller.
 * The corner ✕ shows only while no `DialogCancel` is mounted inside: two ways out that do the same thing are one too
 * many, and a window that gains or loses its Cancel gets or loses the ✕ by itself.
 */
const DialogFrameContext = React.createContext<"default" | "simple">("default");
const DialogCancelContext = React.createContext<((delta: number) => void) | null>(null);
// The count must land before the first paint, or the ✕ flashes; on the server there is no paint and no portal.
const useBeforePaint = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;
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
  frame?: "default" | "simple";
};

const SIMPLE_FRAME = "max-h-[calc((100vh-2rem)/var(--dialog-scale,1))] gap-0 overflow-y-auto rounded-simple-dialog p-8 sm:max-w-[520px]";

const DialogContent = React.forwardRef<React.ElementRef<typeof DialogPrimitive.Content>, DialogContentProps>(
  ({ className, children, hideClose, size = "md", frame = "default", onOpenAutoFocus, onCloseAutoFocus, onInteractOutside, onEscapeKeyDown, style, ...props }, ref) => {
    // Radix gives focus back only to a Dialog.Trigger; a window opened from a card or a menu has none, so focus fell
    // to the page and a keyboard user lost their place. What had focus when it opened gets it back.
    const opener = React.useRef<HTMLElement | null>(null);
    const [cancels, setCancels] = React.useState(0);
    const countCancel = React.useCallback((delta: number) => setCancels((n) => n + delta), []);
    const beside = useDialogBeside(ref);
    const { ref: measured, scale } = useDialogScale();
    const besideRef = beside.ref;
    const place = React.useCallback(
      (node: HTMLDivElement | null) => {
        besideRef(node);
        measured(node);
      },
      [besideRef, measured],
    );
    return (
    <DialogFrameContext.Provider value={frame}>
    <DialogCancelContext.Provider value={countCancel}>
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Content
        ref={place}
        style={scale === 1 ? style : { ...style, zoom: scale, ["--dialog-scale" as string]: scale }}
        data-slot="dialog-content"
        data-motion="dialog"
        className={cn(
          DIALOG_PLACE,
          "z-50 grid gap-6",
          "rounded-panel bg-overlay p-6 text-primary shadow-dialog",
          // Radix focuses the panel itself; without this the global focus outline frames the whole dialog.
          "outline-none focus:outline-none focus-visible:outline-none",
          dialogWidths[size],
          frame === "simple" && SIMPLE_FRAME,
          className,
        )}
        onInteractOutside={(event) => {
          beside.keepOpen(event);
          if (!event.defaultPrevented) onInteractOutside?.(event);
        }}
        onEscapeKeyDown={(event) => {
          beside.keepOpenOnEscape(event);
          if (!event.defaultPrevented) onEscapeKeyDown?.(event);
        }}
        onOpenAutoFocus={(event) => {
          opener.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
          onOpenAutoFocus?.(event);
        }}
        onCloseAutoFocus={(event) => {
          onCloseAutoFocus?.(event);
          const back = opener.current;
          opener.current = null;
          if (event.defaultPrevented || !back || !back.isConnected || back === document.body) return;
          event.preventDefault();
          back.focus();
        }}
        {...props}
      >
        {children}
        {!hideClose && cancels === 0 && (
          <DialogPrimitive.Close
            className="absolute top-4 right-4 inline-flex size-8 items-center justify-center rounded-control text-tertiary transition-colors duration-(--duration-hover) hover:bg-mist hover:text-primary disabled:pointer-events-none"
          >
            <Icon icon={Cancel01Icon} />
            <CloseLabel />
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Content>
    </DialogPortal>
    </DialogCancelContext.Provider>
    </DialogFrameContext.Provider>
    );
  },
);
DialogContent.displayName = DialogPrimitive.Content.displayName;

function CloseLabel() {
  const t = useTranslations("common");
  return <span className="sr-only">{t("actions.close")}</span>;
}

/**
 * A window's Cancel. Mounted inside `DialogContent` it takes the corner ✕ away; outside a dialog it is a plain button.
 * It reads "Cancel" unless given its own words, and does what `onClick` says — pass the window's guarded close so it
 * asks the same question as Esc and a click outside.
 */
const DialogCancel = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "secondary", type = "button", children, ...props }, ref) => {
    const count = React.useContext(DialogCancelContext);
    useBeforePaint(() => {
      if (!count) return;
      count(1);
      return () => count(-1);
    }, [count]);
    return (
      <Button ref={ref} type={type} variant={variant} data-slot="dialog-cancel" {...props}>
        {children ?? <CancelLabel />}
      </Button>
    );
  },
);
DialogCancel.displayName = "DialogCancel";

function CancelLabel() {
  const t = useTranslations("common");
  return <>{t("actions.cancel")}</>;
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
  DialogCancel,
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
