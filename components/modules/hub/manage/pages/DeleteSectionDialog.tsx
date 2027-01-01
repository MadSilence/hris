"use client";

import { messageForError } from "@/lib/errors/errorMessages";
import * as React from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import {
  Dialog,
  DialogCancel,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogTitle,
} from "@/components/desact/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/desact/radio-group";
import { FormError } from "@/components/feedback/FormError";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { cn } from "@/lib/cn";
import { deleteHubSectionAction } from "../../actions";
import { useSectionDeleteImpact } from "../../hooks";
import { unwrapAction } from "@/lib/errors/unwrapAction";

type Named = { id: string; name: string };
type Choice = "delete" | "move";

/** Deleting a section with its pages, or keeping them in another one. */
export const DeleteSectionDialog: React.FC<{
  section: Named;
  others: Named[];
  onClose: () => void;
  onDone: () => void;
}> = ({ section, others, onClose, onDone }) => {
  const t = useTranslations("hub");
  const impact = useSectionDeleteImpact(section.id);
  const [choice, setChoice] = React.useState<Choice>("delete");
  const [target, setTarget] = React.useState<string | null>(others[0]?.id ?? null);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const pages = impact.data?.pages ?? 0;
  const othersPages = impact.data?.othersPages ?? 0;
  const refused = othersPages > 0;
  // An answer that failed may hide pages, so the choice stays on offer.
  const canChoose = !refused && others.length > 0 && (pages > 0 || impact.isError);
  const moving = canChoose && choice === "move";
  /** What goes to the trash: a page with agreements is archived instead. */
  const trashed = pages - (impact.data?.agreedPages ?? 0);

  const line = () => {
    if (impact.isLoading) return t("manage.confirm.deleteSectionChecking");
    if (impact.isError || !impact.data) return t("manage.confirm.deleteSectionUnchecked");
    if (refused) return t("manage.confirm.deleteSectionOthers", { count: othersPages });
    const { agreedPages, firstAgreedPage } = impact.data;
    if (pages === 0) return t("manage.confirm.deleteSectionNoPages");
    const all = t("manage.confirm.deleteSectionPages", { count: pages });
    if (agreedPages === 0) return all;
    return `${all} ${
      agreedPages > 1
        ? t("manage.confirm.deleteSectionAgreedMany", { count: agreedPages })
        : t(pages === 1 ? "manage.confirm.deleteSectionAgreedOnly" : "manage.confirm.deleteSectionAgreedOne", {
            page: firstAgreedPage ?? "",
          })
    }`;
  };

  const run = async () => {
    if (busy || impact.isLoading || refused) return;
    setBusy(true);
    setError(null);
    try {
      unwrapAction(
        await deleteHubSectionAction({
          id: section.id,
          request: moving ? { movePagesTo: target, deletePages: false } : { movePagesTo: null, deletePages: true },
        }),
      );
      onDone();
    } catch (e) {
      setError(messageForError(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open onOpenChange={(open) => !open && !busy && onClose()}>
      <DialogContent frame="simple">
        <DialogTitle className="break-words">{t("manage.confirm.deleteSectionTitle", { section: section.name })}</DialogTitle>
        <DialogDescription className="mt-2">{line()}</DialogDescription>
        {!canChoose && !refused && !impact.isLoading && trashed > 0 && (
          <p className="mt-1 text-label font-normal text-tertiary">{t("manage.confirm.deleteWithPagesHint", { count: trashed })}</p>
        )}
        {canChoose && (
          <RadioGroup value={choice} onValueChange={(v) => setChoice(v as Choice)} className="mt-2.5 gap-2.5">
            <ChoiceCard
              value="delete"
              picked={!moving}
              title={t("manage.confirm.deleteWithPages")}
              hint={t("manage.confirm.deleteWithPagesHint", { count: impact.data ? pages : 2 })}
            />
            <ChoiceCard value="move" picked={moving} title={t("manage.confirm.keepPages")} hint={t("manage.confirm.keepPagesHint")}>
              {moving && (
                <SearchableSelect
                  options={others.map((s) => ({ value: s.id, label: s.name }))}
                  value={target}
                  onChange={setTarget}
                  clearable={false}
                  findLabel={t("removed.findSection")}
                  aria-label={t("manage.pages.section")}
                />
              )}
            </ChoiceCard>
          </RadioGroup>
        )}
        <FormError message={error} className="mt-4" />
        <DialogFooter className="mt-7">
          <DialogCancel onClick={() => !busy && onClose()} />
          <Button type="button" variant="destructive-confirm" loading={busy} disabled={refused} onClick={() => void run()}>
            {t(moving ? "manage.confirm.moveAndDelete" : "manage.menu.deleteSection")}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const ChoiceCard: React.FC<{
  value: Choice;
  picked: boolean;
  title: string;
  hint: string;
  children?: React.ReactNode;
}> = ({ value, picked, title, hint, children }) => (
  <div className={cn("rounded-card border p-4", picked ? "border-accent bg-accent-subtle" : "border-divider")}>
    <label className="flex cursor-pointer items-start gap-3">
      <RadioGroupItem value={value} className="mt-0.5" aria-label={title} />
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-body font-medium text-primary">{title}</span>
        <span className="text-label font-normal text-tertiary">{hint}</span>
      </span>
    </label>
    {children && <div className="mt-2.5 pl-7">{children}</div>}
  </div>
);
