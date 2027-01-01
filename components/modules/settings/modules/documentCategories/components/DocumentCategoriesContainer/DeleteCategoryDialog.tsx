"use client";

import { messageForError } from "@/lib/errors/errorMessages";
import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import type { DocumentCategoryDTO, DocumentCategoryDeleteImpactDTO } from "@/api/modules/documents/dto";
import { Button } from "@/components/desact/button";
import {
  Dialog,
  DialogCancel,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/desact/dialog";
import { FieldError } from "@/components/desact/field-error";
import { RadioGroup, RadioGroupItem } from "@/components/desact/radio-group";
import { Skeleton } from "@/components/desact/skeleton";
import { ErrorState } from "@/components/feedback/ErrorState";
import { FormError } from "@/components/feedback/FormError";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { useDeleteDocumentCategory } from "@/components/modules/settings/modules/documentCategories/hooks/useDocumentCategoryMutations";

const messageOf = (error: unknown): string | null => (error ? messageForError(error) : null);

/**
 * A category nobody uses gets a plain confirm; one documents carry asks whether they keep the tag (the default —
 * nobody picks it again) or move to another category.
 */
export function DeleteCategoryDialog({ category, others, onCloseAction }: {
  category: DocumentCategoryDTO | null;
  /** The categories the documents may move to: in use, not this one. */
  others: DocumentCategoryDTO[];
  onCloseAction: () => void;
}) {
  const t = useTranslations("settings.documentCategories");
  const tCommon = useTranslations("common");
  const { internalApiClient } = useAppDataContext();
  const remove = useDeleteDocumentCategory();
  const [strategy, setStrategy] = useState<"KEEP" | "MOVE">("KEEP");
  const [target, setTarget] = useState<string | null>(null);
  const [tried, setTried] = useState(false);
  const open = category !== null;
  const impact = useQuery<DocumentCategoryDeleteImpactDTO>({
    queryKey: ["DOCUMENT_CATEGORY_DELETE_IMPACT", category?.id],
    enabled: open,
    staleTime: 0,
    retry: 1,
    queryFn: () => internalApiClient.get<DocumentCategoryDeleteImpactDTO>(`/documents/categories/${category?.id}/delete-impact`),
  });

  useEffect(() => {
    if (!open) return;
    setStrategy("KEEP");
    setTarget(null);
    setTried(false);
    remove.reset();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reset once per opening
  }, [open, category?.id]);

  const name = category?.name ?? "";
  const count = impact.data?.documents ?? 0;
  // The trash counts too — a move re-tags it, so the sentence and the choice both see it.
  const trashed = impact.data?.trashed ?? 0;
  const used = count + trashed > 0;
  const moving = used && strategy === "MOVE";
  const missingTarget = moving && !target;

  const confirm = async () => {
    if (!category || remove.isPending) return;
    setTried(true);
    if (missingTarget) return;
    try {
      await remove.mutateAsync({ id: category.id, strategy: moving ? "MOVE" : "KEEP", targetCategoryId: moving ? target : null });
      onCloseAction();
    } catch {
      // Shown in the dialog.
    }
  };

  return (
    <Dialog open={open} onOpenChange={(next) => { if (!next && !remove.isPending) onCloseAction(); }}>
      <DialogContent size="md">
        <form
          noValidate
          className="flex flex-col gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            void confirm();
          }}
        >
          <DialogHeader>
            <DialogTitle>{t("deleteTitle", { name })}</DialogTitle>
            {/* A div, not the default <p>: the skeleton is a div, and a div in a p is invalid. */}
            <DialogDescription asChild>
              <div>{impact.isLoading ? <Skeleton className="h-4 w-48" /> : trashed > 0 ? t("deleteCountWithTrash", { count, trashed }) : t("deleteCount", { count })}</div>
            </DialogDescription>
          </DialogHeader>

          {impact.isError && <ErrorState compact error={impact.error} onRetry={() => void impact.refetch()} />}

          {used && (
            <RadioGroup value={strategy} onValueChange={(v) => setStrategy(v as "KEEP" | "MOVE")} className="gap-4">
              <label className="flex cursor-pointer items-start gap-3">
                <RadioGroupItem value="KEEP" className="mt-0.5" aria-label={t("keep")} />
                <span className="flex flex-col gap-0.5">
                  <span className="text-body text-primary">{t("keep")}</span>
                  <span className="text-hint text-tertiary">{t("keepHint", { name })}</span>
                </span>
              </label>
              <div className="flex items-start gap-3">
                <RadioGroupItem id="category-delete-move" value="MOVE" className="mt-0.5" aria-label={t("move")} />
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <label htmlFor="category-delete-move" className="cursor-pointer text-body text-primary">{t("move")}</label>
                  {moving && (
                    <div>
                      <SearchableSelect
                        id="category-delete-target"
                        options={others.map((c) => ({ value: c.id, label: c.name }))}
                        value={target}
                        onChange={setTarget}
                        placeholder={t("moveTo")}
                      />
                      <FieldError>{tried && missingTarget ? t("moveToRequired") : null}</FieldError>
                    </div>
                  )}
                </div>
              </div>
            </RadioGroup>
          )}

          <FormError message={messageOf(remove.error)} />

          <DialogFooter>
            <DialogCancel onClick={onCloseAction}>{tCommon("actions.cancel")}</DialogCancel>
            <Button type="submit" variant="destructive-confirm" loading={remove.isPending}>
              {moving ? t("deleteAndMove") : t("deleteConfirm")}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
