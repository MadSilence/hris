"use client";

import * as React from "react";
import { MinusSignIcon, PlusSignIcon } from "@hugeicons/core-free-icons";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { Icon } from "@/components/desact/icon";
import { FormError } from "@/components/feedback/FormError";
import { cn } from "@/lib/cn";

export type ReviewLine = { gain: boolean; text: React.ReactNode };
/** `name` heads the lines where several roles are saved at once. */
export type ReviewPart = { id: string; name?: string; people?: number; lines: ReviewLine[] };

/** Before a role is saved: what the people with it gain and lose, in plain words. */
export const ReviewDialog: React.FC<{
  title: string;
  parts: ReviewPart[];
  saving: boolean;
  error: string | null;
  onKeep: () => void;
  onSave: () => void;
}> = ({ title, parts, saving, error, onKeep, onSave }) => {
  const t = useTranslations("roles.review");
  const tCommon = useTranslations("common");
  return (
    <Dialog open onOpenChange={(open) => !open && !saving && onKeep()}>
      <DialogContent className="sm:max-w-[560px]">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription className={parts.length > 1 ? "sr-only" : undefined}>
            {parts.length === 1 ? t("lead", { count: parts[0].people ?? 0 }) : title}
          </DialogDescription>
        </DialogHeader>
        <div className="flex max-h-[50vh] flex-col gap-5 overflow-y-auto">
          {parts.map((part) => (
            <section key={part.id} aria-label={part.name}>
              {part.name && (
                <>
                  <h3 className="text-body font-semibold text-primary">{part.name}</h3>
                  <p className="text-label font-normal text-secondary">{t("lead", { count: part.people ?? 0 })}</p>
                </>
              )}
              <ul>
                {part.lines.map((line, at) => (
                  <li key={at} className="flex items-start gap-4 border-t border-divider py-3.5 text-body text-primary first:border-t-0">
                    <Icon
                      icon={line.gain ? PlusSignIcon : MinusSignIcon}
                      size="sm"
                      className={cn("mt-0.5 shrink-0", line.gain ? "text-status-approved-text" : "text-danger-text")}
                    />
                    <span className="min-w-0">{line.text}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <FormError message={error} />
        <DialogFooter>
          <DialogCancel type="button" variant="secondary" disabled={saving} onClick={onKeep}>{t("keep")}</DialogCancel>
          <Button type="button" loading={saving} onClick={onSave}>{tCommon("actions.save")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
