"use client";

import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { Cancel01Icon, SidebarLeftIcon } from "@hugeicons/core-free-icons";

import { useTranslations } from "next-intl";
import { cn } from "@/lib/cn";
import { useIsMobile } from "./use-mobile";
import { Button } from "./button";
import { Icon } from "./icon";
import { Separator } from "./separator";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "./sheet";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./tooltip";

/* The app's navigation column; collapsed it shows icons only, each with a tooltip. On a phone it is a sheet. */
const SIDEBAR_KEYBOARD_SHORTCUT = "b";

type SidebarContextProps = {
  state: "expanded" | "collapsed";
  open: boolean;
  setOpen: (open: boolean) => void;
  openMobile: boolean;
  setOpenMobile: (open: boolean) => void;
  /** Where the focus was when the sheet opened: it goes back there when the sheet closes. */
  openedFrom: React.RefObject<HTMLElement | null>;
  isMobile: boolean;
  toggleSidebar: () => void;
};

const SidebarContext = React.createContext<SidebarContextProps | null>(null);

function useSidebar() {
  const context = React.useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider.");
  }
  return context;
}

function SidebarProvider({
  defaultOpen = true,
  open: openProp,
  onOpenChange: setOpenProp,
  openMobile: openMobileProp,
  onOpenMobileChange,
  className,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The phone's sheet, when a button outside the sidebar opens it. */
  openMobile?: boolean;
  onOpenMobileChange?: (open: boolean) => void;
}) {
  const isMobile = useIsMobile();
  const [uncontrolledMobile, setUncontrolledMobile] = React.useState(false);
  const openMobile = openMobileProp ?? uncontrolledMobile;
  const setOpenMobile = onOpenMobileChange ?? setUncontrolledMobile;
  const openedFrom = React.useRef<HTMLElement | null>(null);
  const [uncontrolledOpen, setUncontrolledOpen] = React.useState(defaultOpen);
  const open = openProp ?? uncontrolledOpen;

  const setOpen = React.useCallback(
    (value: boolean) => {
      if (setOpenProp) {
        setOpenProp(value);
      } else {
        setUncontrolledOpen(value);
      }
    },
    [setOpenProp],
  );

  const toggleSidebar = React.useCallback(() => {
    if (isMobile) {
      setOpenMobile(!openMobile);
    } else {
      setOpen(!open);
    }
  }, [isMobile, open, setOpen, openMobile, setOpenMobile]);

  React.useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === SIDEBAR_KEYBOARD_SHORTCUT && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        toggleSidebar();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [toggleSidebar]);

  const state = open ? "expanded" : "collapsed";
  const value = React.useMemo<SidebarContextProps>(
    () => ({ state, open, setOpen, isMobile, openMobile, setOpenMobile, openedFrom, toggleSidebar }),
    [state, open, setOpen, isMobile, openMobile, setOpenMobile, toggleSidebar],
  );

  return (
    <SidebarContext.Provider value={value}>
      <TooltipProvider>
        <div data-slot="sidebar-wrapper" className={cn("group/sidebar-wrapper flex h-full min-h-0 w-full", className)} {...props}>
          {children}
        </div>
      </TooltipProvider>
    </SidebarContext.Provider>
  );
}

function Sidebar({ className, children, ...props }: React.ComponentProps<"div">) {
  const { isMobile, state, openMobile, setOpenMobile, openedFrom } = useSidebar();
  const t = useTranslations("common");

  if (isMobile) {
    return (
      <Sheet open={openMobile} onOpenChange={setOpenMobile}>
        <SheetContent
          side="left"
          ownClose
          data-slot="sidebar"
          data-mobile="true"
          onOpenAutoFocus={(event) => {
            const close = (event.currentTarget as HTMLElement).querySelector<HTMLElement>("[data-slot=sidebar-close]");
            openedFrom.current = document.activeElement as HTMLElement | null;
            if (!close) return;
            event.preventDefault();
            close.focus();
          }}
          onCloseAutoFocus={(event) => {
            event.preventDefault();
            openedFrom.current?.focus();
          }}
          className="w-78 max-w-[calc(100vw-56px)] gap-0 rounded-none bg-sidebar p-0 text-sidebar-text"
        >
          <SheetHeader className="sr-only">
            <SheetTitle>{t("sidebar.title")}</SheetTitle>
            <SheetDescription>{t("sidebar.description")}</SheetDescription>
          </SheetHeader>
          <div className="flex h-full w-full flex-col">{children}</div>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <div className="group peer hidden text-sidebar-text md:block" data-state={state} data-slot="sidebar">
      <div
        data-slot="sidebar-gap"
        className="relative w-(--sidebar-width) transition-[width] duration-(--duration-dialog) ease-standard group-data-[state=collapsed]:w-(--sidebar-collapsed)"
      />
      <div
        data-slot="sidebar-container"
        className={cn(
          // The shell's row is `relative`, so the column fills the window under any banner.
          "absolute inset-y-0 left-0 z-10 hidden h-full w-(--sidebar-width) border-r border-sidebar-border bg-sidebar md:flex",
          "transition-[width] duration-(--duration-dialog) ease-standard group-data-[state=collapsed]:w-(--sidebar-collapsed)",
          className,
        )}
        {...props}
      >
        <div data-slot="sidebar-inner" className="flex h-full w-full flex-col">
          {children}
        </div>
      </div>
    </div>
  );
}

function SidebarTrigger({ className, onClick, ...props }: React.ComponentProps<typeof Button>) {
  const { toggleSidebar, state } = useSidebar();
  const t = useTranslations("common");
  return (
    <Button
      type="button"
      data-slot="sidebar-trigger"
      variant="ghost"
      size="icon-sm"
      aria-label={state === "expanded" ? t("sidebar.collapse") : t("sidebar.expand")}
      className={cn("text-sidebar-icon", className)}
      onClick={(event) => {
        onClick?.(event);
        toggleSidebar();
      }}
      {...props}
    >
      <Icon icon={SidebarLeftIcon} />
    </Button>
  );
}

/**
 * The phone sheet's ×, in the place of the button that folds the column. It asks the sidebar itself whether there is a
 * sheet: the caller's own answer changes a moment apart while a window crosses the phone's width, and an × with no
 * sheet around it throws.
 */
function SidebarClose({ className, ...props }: React.ComponentProps<typeof SheetClose>) {
  const t = useTranslations("common");
  const { isMobile } = useSidebar();
  if (!isMobile) return null;
  return (
    <SheetClose
      data-slot="sidebar-close"
      aria-label={t("actions.close")}
      className={cn(
        "inline-flex size-11 shrink-0 items-center justify-center rounded-control text-primary outline-none hover:bg-sidebar-item-hover focus-visible:shadow-focus",
        className,
      )}
      {...props}
    >
      <Icon icon={Cancel01Icon} className="size-5.5" />
    </SheetClose>
  );
}

function SidebarRail({ className, ...props }: React.ComponentProps<"button">) {
  const { toggleSidebar } = useSidebar();
  const t = useTranslations("common");
  return (
    <button
      type="button"
      data-slot="sidebar-rail"
      aria-label={t("sidebar.toggle")}
      tabIndex={-1}
      onClick={toggleSidebar}
      title={t("sidebar.toggle")}
      className={cn(
        "absolute inset-y-0 -right-2 z-20 hidden w-4 cursor-w-resize sm:flex",
        "after:absolute after:inset-y-0 after:left-1/2 after:w-px hover:after:bg-strong",
        "group-data-[state=collapsed]:cursor-e-resize",
        className,
      )}
      {...props}
    />
  );
}

function SidebarHeader({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-header" className={cn("flex flex-col gap-2 p-3", className)} {...props} />;
}

function SidebarFooter({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="sidebar-footer" className={cn("flex flex-col gap-2 p-3", className)} {...props} />;
}

function SidebarSeparator({ className, ...props }: React.ComponentProps<typeof Separator>) {
  return <Separator data-slot="sidebar-separator" className={cn("bg-sidebar-border", className)} {...props} />;
}

function SidebarContent({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-content"
      className={cn("flex min-h-0 flex-1 flex-col gap-2 overflow-auto px-3 group-data-[state=collapsed]:overflow-hidden", className)}
      {...props}
    />
  );
}

function SidebarMenu({ className, ...props }: React.ComponentProps<"ul">) {
  return <ul data-slot="sidebar-menu" className={cn("flex w-full min-w-0 flex-col gap-1", className)} {...props} />;
}

function SidebarMenuItem({ className, ...props }: React.ComponentProps<"li">) {
  return <li data-slot="sidebar-menu-item" className={cn("group/menu-item relative", className)} {...props} />;
}

const menuButton = cn(
  "flex h-8 w-full min-w-0 max-md:h-11 items-center gap-3 overflow-hidden rounded-control px-2 text-left text-body font-medium text-sidebar-text outline-hidden",
  "transition-colors duration-(--duration-hover)",
  "hover:bg-sidebar-item-hover data-[active=true]:bg-sidebar-item-active data-[active=true]:text-sidebar-item-active-text",
  "focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-sidebar-focus",
  "disabled:pointer-events-none disabled:text-disabled aria-disabled:pointer-events-none",
  "group-data-[state=collapsed]:h-8 group-data-[state=collapsed]:w-10 group-data-[state=collapsed]:justify-center group-data-[state=collapsed]:px-0",
  "group-data-[state=collapsed]:[&>svg]:text-secondary group-data-[state=collapsed]:data-[active=true]:[&>svg]:text-sidebar-item-active-text",
  // Collapsed, the label goes (its tooltip says it); a badge's dot (aria-hidden) stays.
  "group-data-[state=collapsed]:[&>span:not([aria-hidden])]:hidden",
  "[&>svg]:text-sidebar-icon data-[active=true]:[&>svg]:text-sidebar-item-active-text [&>span:last-child]:truncate",
);

function SidebarMenuButton({
  asChild = false,
  isActive = false,
  tooltip,
  className,
  ...props
}: React.ComponentProps<"button"> & {
  asChild?: boolean;
  isActive?: boolean;
  tooltip?: string;
}) {
  const Comp = asChild ? Slot : "button";
  const { isMobile, state } = useSidebar();

  const button = (
    <Comp data-slot="sidebar-menu-button" data-active={isActive} className={cn(menuButton, className)} {...props} />
  );

  if (!tooltip) {
    return button;
  }

  return (
    <Tooltip>
      <TooltipTrigger asChild>{button}</TooltipTrigger>
      <TooltipContent side="right" align="center" hidden={state !== "collapsed" || isMobile}>
        {tooltip}
      </TooltipContent>
    </Tooltip>
  );
}

export {
  Sidebar,
  SidebarClose,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
};
