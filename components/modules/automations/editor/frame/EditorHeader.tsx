"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Cancel01Icon, PlayIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/desact/popover";
import { Skeleton } from "@/components/desact/skeleton";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/desact/tooltip";
import {
  AUTOMATION_ICONS,
  AutomationIcon,
  AutomationStatusBadge,
  defaultIconFor,
  isAutomationIconCode,
  type AutomationIconCode,
} from "@/components/modules/automations/shared";
import type { AutomationStatus, TriggerSpec } from "@/models/automations";
import { cn } from "@/lib/cn";
import type { HeaderButton } from "../state/editorLogic";
import { useHint } from "@/components/modules/hints";

const PRIMARY: HeaderButton[] = ["turnOn", "saveChanges"];

export const NAME_MAX = 60;

/** Whether what is on screen is saved — shown in edit mode only. "unsaved" is a save that failed. */
export type SaveState = "saved" | "unsaved" | "saving";

/** From the tile's bottom edge to 4 px under the header's line: the header is 64 high, the tile 28, centred. */
const MENU_OFFSET = 22;

/** The icon tile: a menu of the twelve icons a flow may be given; a retired icon it still has is shown, never offered. */
const IconMenu: React.FC<{ icon: string | null; trigger: TriggerSpec | null; onPick: (code: AutomationIconCode) => void }> = ({
  icon,
  trigger,
  onPick,
}) => {
  const t = useTranslations("automationsEditor");
  const [open, setOpen] = React.useState(false);
  // A retired icon matches no tile, so none reads as picked.
  const current = icon ? (isAutomationIconCode(icon) ? icon : null) : defaultIconFor(trigger);
  const codes = Object.keys(AUTOMATION_ICONS) as AutomationIconCode[];
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={t("header.icon")}
          data-test="header-icon"
          className="inline-flex size-7 shrink-0 items-center justify-center rounded-control bg-accent-subtle text-accent outline-none focus-visible:shadow-focus data-[state=open]:shadow-focus"
        >
          <AutomationIcon icon={icon} trigger={trigger} size={16} />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" sideOffset={MENU_OFFSET} className="w-auto p-2">
        <div role="radiogroup" aria-label={t("header.icon")} className="grid grid-cols-4 gap-1">
          {codes.map((code) => (
            <button
              key={code}
              type="button"
              role="radio"
              aria-checked={current === code}
              aria-label={t(`header.iconNames.${code}`)}
              onClick={() => {
                onPick(code);
                setOpen(false);
              }}
              className={cn(
                "flex size-9 items-center justify-center rounded-control outline-none transition-colors duration-(--duration-hover) focus-visible:shadow-focus",
                current === code ? "bg-accent-muted text-accent" : "text-secondary hover:bg-subtle",
              )}
            >
              <Icon icon={AUTOMATION_ICONS[code]} />
            </button>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
};

/** The name, renamed in place: Enter saves, Esc puts it back; leaving the field keeps what was typed. */
const NameField: React.FC<{ name: string; canRename: boolean; onRename: (name: string) => void }> = ({ name, canRename, onRename }) => {
  const t = useTranslations("automationsEditor");
  const [editing, setEditing] = React.useState(false);
  const [value, setValue] = React.useState(name);
  const settled = React.useRef(false);

  const start = () => {
    setValue(name);
    settled.current = false;
    setEditing(true);
  };
  const finish = (keep: boolean) => {
    if (settled.current) return;
    settled.current = true;
    const next = value.trim();
    if (keep && next && next !== name) onRename(next);
    setEditing(false);
  };

  if (editing) {
    return (
      <input
        autoFocus
        value={value}
        maxLength={NAME_MAX}
        aria-label={t("header.name")}
        data-test="header-name-input"
        onFocus={(e) => e.currentTarget.select()}
        onChange={(e) => setValue(e.currentTarget.value)}
        onBlur={() => finish(true)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            finish(true);
          } else if (e.key === "Escape") {
            e.preventDefault();
            finish(false);
          }
        }}
        className="h-8 w-80 min-w-0 rounded-control border border-accent bg-card px-2.5 text-card-title text-primary shadow-focus outline-none"
      />
    );
  }

  const label = <span className="block truncate text-card-title text-primary">{name}</span>;
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        {canRename ? (
          <button
            type="button"
            onClick={start}
            aria-label={t("header.rename", { name })}
            data-test="header-name"
            className="min-w-0 rounded-control px-1.5 py-0.5 outline-none hover:bg-subtle focus-visible:shadow-focus"
          >
            {label}
          </button>
        ) : (
          <span className="min-w-0 px-1.5">{label}</span>
        )}
      </TooltipTrigger>
      <TooltipContent side="bottom">{name}</TooltipContent>
    </Tooltip>
  );
};

/**
 * The editor's header: ×, the icon (a menu of icons) and the name (renamed in place), the status pill and whether it
 * is saved; on the right Test run, then the buttons of the status.
 */
export const EditorHeader: React.FC<{
  name: string;
  icon: string | null;
  trigger: TriggerSpec | null;
  status: AutomationStatus;
  /** It stopped by itself, so it reads Paused and not Off. */
  stopped?: boolean;
  buttons: HeaderButton[];
  /** A button busy while it sends; nothing here is otherwise disabled. */
  busy?: Partial<Record<HeaderButton, boolean>>;
  canRename: boolean;
  /** "Saved", "Saving…", or a save that failed; null in read mode and before anything is saved. */
  saveState?: SaveState | null;
  /** A live one's changes are kept but not published. */
  notLive?: boolean;
  /** The test run is open — its button shows pressed. */
  testRunOpen?: boolean;
  /** The flow is whole and not turned on yet: the time to say it can be tried on one person. */
  readyToTry?: boolean;
  onRename: (name: string) => void;
  onIcon: (icon: AutomationIconCode) => void;
  onClose: () => void;
  onButton: (button: HeaderButton) => void;
}> = ({
  name,
  icon,
  trigger,
  status,
  stopped = false,
  buttons,
  busy = {},
  canRename,
  saveState = null,
  notLive = false,
  testRunOpen = false,
  readyToTry = false,
  onRename,
  onIcon,
  onClose,
  onButton,
}) => {
  const t = useTranslations("automationsEditor");
  const tryHint = useHint("test-run", readyToTry && !testRunOpen && buttons.includes("testRun"));
  const state = saveState ? t(`header.saveState.${saveState}`) : null;

  return (
    <header className="flex h-16 shrink-0 items-center gap-3 border-b border-divider bg-card px-6">
      <Button type="button" variant="secondary" size="icon" onClick={onClose} aria-label={t("header.close")} data-test="header-close">
        <Icon icon={Cancel01Icon} />
      </Button>
      <span className="flex min-w-0 items-center gap-1.5">
        {canRename ? (
          <IconMenu icon={icon} trigger={trigger} onPick={onIcon} />
        ) : (
          <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-control bg-accent-subtle text-accent">
            <AutomationIcon icon={icon} trigger={trigger} size={16} />
          </span>
        )}
        <NameField name={name} canRename={canRename} onRename={onRename} />
      </span>
      <AutomationStatusBadge status={status} stopped={stopped} />
      {(state || notLive) && (
        <span
          role="status"
          data-test="save-state"
          className={cn("shrink-0 text-label font-normal", saveState === "unsaved" ? "text-status-pending-text" : "text-tertiary")}
        >
          {notLive ? t("header.notLive", { state: state ?? t("header.saveState.saved") }) : state}
        </span>
      )}
      <div className="ml-auto flex shrink-0 items-center gap-3">
        {buttons.map((button) => (
          <Button
            key={button}
            type="button"
            {...(button === "testRun" ? tryHint : {})}
            variant={PRIMARY.includes(button) ? "primary" : "secondary"}
            disabled={busy[button]}
            aria-busy={busy[button] || undefined}
            aria-pressed={button === "testRun" ? testRunOpen : undefined}
            onClick={() => onButton(button)}
            data-test={`header-${button}`}
            className={cn(button === "testRun" && testRunOpen && "bg-mist hover:bg-mist")}
          >
            {button === "testRun" && <Icon icon={PlayIcon} />}
            {t(`header.${button}`)}
          </Button>
        ))}
      </div>
    </header>
  );
};

/** The header while the automation loads: a skeleton name, no buttons. */
export const EditorHeaderSkeleton: React.FC<{ onClose: () => void; announce?: boolean }> = ({ onClose, announce = true }) => {
  const t = useTranslations("automationsEditor");
  return (
    <header className="flex h-16 shrink-0 items-center gap-3 border-b border-divider bg-card px-6">
      <Button type="button" variant="secondary" size="icon" onClick={onClose} aria-label={t("header.close")}>
        <Icon icon={Cancel01Icon} />
      </Button>
      <Skeleton className="size-8" />
      <Skeleton className="h-5 w-48" />
      {announce && <span className="sr-only" role="status">{t("header.loading")}</span>}
    </header>
  );
};
