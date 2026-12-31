"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import type { IconSvgElement } from "@hugeicons/react";

import { Icon } from "@/components/desact/icon";
import { ActionStatus } from "@/components/models/ActionStatus";
import { updateUserSettingsAction } from "@/components/modules/userSettings/actions";
import { USER_SETTINGS_QK } from "@/components/modules/userSettings/hooks";
import type { UpdateUserSettingsRequest, UserSettingsDTO } from "@/api/modules/userSettings/dto";
import { cn } from "@/lib/cn";
import { isFallbackErrorMessage } from "@/lib/errors/errorMessages";
import type { ActionResult } from "@/lib/errors/withActionError";

/** What a failed save names: "Couldn’t save the {thing}". */
export type SavedThing =
  | "language" | "timeZone" | "dateFormat" | "timeFormat" | "weekStart"
  | "birthday" | "delegation" | "notifications" | "dailyEmail" | "calendar";

type Flash = "saved" | "copied" | null;

const SavedContext = React.createContext<{ flash: Flash; show: (kind: Exclude<Flash, null>) => void }>({
  flash: null,
  show: () => undefined,
});

/** Holds the mark beside the page title: every part of the sheet saves on change and says so in one place. */
export const SavedProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [flash, setFlash] = React.useState<Flash>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const show = React.useCallback((kind: Exclude<Flash, null>) => {
    if (timer.current) clearTimeout(timer.current);
    setFlash(kind);
    timer.current = setTimeout(() => setFlash(null), 2000);
  }, []);
  React.useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);
  const value = React.useMemo(() => ({ flash, show }), [flash, show]);
  return <SavedContext.Provider value={value}>{children}</SavedContext.Provider>;
};

export const useSavedMark = () => React.useContext(SavedContext);

/** The error card of a change that did not save, with the way to try it again. */
export const useSaveFailed = () => {
  const t = useTranslations("preferences");
  return React.useCallback(
    (thing: SavedThing, retry: () => void, refusal?: Pick<ActionResult, "errorMessage">) => {
      const reason = refusal?.errorMessage;
      const description = isFallbackErrorMessage(reason) ? undefined : reason;
      toast.error(t("saveFailed", { thing }), { description, action: { label: t("retry"), onClick: retry } });
    },
    [t],
  );
};

/**
 * Saves one of the person's own settings the moment it changes: the screen shows the new value at once, goes back
 * to the old one when the save fails, and offers to try again.
 */
export const useSaveSetting = () => {
  const queryClient = useQueryClient();
  const { show } = useSavedMark();
  const failed = useSaveFailed();

  const save = React.useCallback(
    async (payload: UpdateUserSettingsRequest, shown: Partial<UserSettingsDTO>, thing: SavedThing): Promise<boolean> => {
      const before = queryClient.getQueryData<UserSettingsDTO>(USER_SETTINGS_QK);
      if (before) queryClient.setQueryData<UserSettingsDTO>(USER_SETTINGS_QK, { ...before, ...shown });
      const result = await updateUserSettingsAction(payload);
      if (result.status !== ActionStatus.SUCCESS || !result.data) {
        if (before) queryClient.setQueryData<UserSettingsDTO>(USER_SETTINGS_QK, before);
        failed(thing, () => void save(payload, shown, thing), result);
        return false;
      }
      queryClient.setQueryData<UserSettingsDTO>(USER_SETTINGS_QK, result.data);
      show("saved");
      return true;
    },
    [queryClient, show, failed],
  );
  return save;
};

/** One part of the sheet: its name beside a round icon on the left, its controls on the right. */
export const PreferencesPart: React.FC<{ icon: IconSvgElement; title: string; id?: string; children: React.ReactNode }> = ({
  icon,
  title,
  id,
  children,
}) => {
  const part = React.useRef<HTMLElement>(null);
  // The sheet is drawn after its settings are read, too late for the browser to find the address's anchor itself.
  React.useEffect(() => {
    if (id && window.location.hash === `#${id}`) part.current?.scrollIntoView();
  }, [id]);
  return (
    <section ref={part} id={id} className="scroll-mt-6 grid grid-cols-[260px_minmax(0,1fr)] gap-10 border-b border-divider py-7 last:border-b-0 @max-[760px]/sheet:grid-cols-1 @max-[760px]/sheet:gap-4">
      <div className="flex items-center gap-3.5 self-start">
        <span className="flex size-10 flex-none items-center justify-center rounded-pill bg-accent-subtle text-accent-text">
          <Icon icon={icon} />
        </span>
        <h2 className="text-profile-heading text-primary">{title}</h2>
      </div>
      <div className="min-w-0">{children}</div>
    </section>
  );
};

/** A labelled line of a part: the words on the left, its switch, field or button on the right. */
export const PreferenceRow: React.FC<{
  label: React.ReactNode;
  hint?: React.ReactNode;
  htmlFor?: string;
  dense?: boolean;
  className?: string;
  children?: React.ReactNode;
}> = ({ label, hint, htmlFor, dense, className, children }) => (
  <div className={cn("flex items-center justify-between gap-6", dense ? "min-h-9" : "min-h-12", className)}>
    <div className="min-w-0">
      <label htmlFor={htmlFor} className="block text-body font-medium text-primary">{label}</label>
      {hint && <p className="text-label font-normal text-tertiary">{hint}</p>}
    </div>
    {children && <div className="flex flex-none items-center gap-2">{children}</div>}
  </div>
);
