"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { useQuery } from "@tanstack/react-query";
import { Alert02Icon } from "@hugeicons/core-free-icons";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/desact/dialog";
import { Icon } from "@/components/desact/icon";
import { NodRing } from "@/components/desact/nod";
import { ErrorState } from "@/components/feedback/ErrorState";
import { UserPickerField, type PickedUser } from "@/components/modules/settings/shared/UserPickerField/UserPickerField";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { PdfViewer } from "@/components/ui/PdfViewer";
import { personHref } from "@/components/ui/PersonName";
import { displayName } from "@/models/user/personName";
import type { TemplateField } from "@/models/documentTemplates";
import { useFieldLabel } from "../hooks";

/** The document as it will be printed, made from the draft for one person. */
export const PreviewWindow: React.FC<{
  id: string;
  /** The saved text this is a picture of: another one is drawn anew. */
  stamp: string;
  person: PickedUser | null;
  onPerson: (person: PickedUser) => void;
  /** The fields the text uses, with this person's values. */
  fields: TemplateField[];
  used: string[];
  onClose: () => void;
}> = ({ id, stamp, person, onPerson, fields, used, onClose }) => {
  const t = useTranslations("documentTemplates.preview");
  const label = useFieldLabel();
  const pickerId = React.useId();
  const { internalApiClient } = useAppDataContext();
  const pdf = useQuery<Blob>({
    queryKey: ["DOCUMENT_TEMPLATE_PREVIEW", id, person?.id, stamp],
    queryFn: async () => (await internalApiClient.fetch(`/documents/templates/${id}/preview?userId=${person?.id}`)).blob(),
    enabled: person !== null,
    gcTime: 0,
    staleTime: Infinity,
    refetchOnWindowFocus: false,
    retry: false,
  });
  const [url, setUrl] = React.useState<string | null>(null);
  React.useEffect(() => {
    if (!pdf.data) return setUrl(null);
    const next = URL.createObjectURL(pdf.data);
    setUrl(next);
    return () => URL.revokeObjectURL(next);
  }, [pdf.data]);

  const empty = fields.filter((f) => f.state === "EMPTY" && used.includes(f.key)).map((f) => label(f.key));

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent frame="simple" className="flex h-[min(1000px,calc(100vh-2rem))] flex-col overflow-hidden p-0 sm:max-w-[920px]">
        <div className="flex shrink-0 flex-col gap-3 px-8 pt-7 pb-[18px]">
          <DialogTitle>{t("title")}</DialogTitle>
          <DialogDescription className="sr-only">{t("description")}</DialogDescription>
          <div className="flex items-center gap-3">
            <label htmlFor={pickerId} className="text-label font-normal text-tertiary">
              {t("shownFor")}
            </label>
            <div className="w-[260px]">
              <UserPickerField id={pickerId} value={person} allowClear={false} withJob onChange={(next) => next && onPerson(next)} />
            </div>
          </div>
          {empty.length > 0 && person && (
            <div role="status" className="flex items-center gap-2.5 rounded-tint bg-status-pending-bg px-3.5 py-3 text-body text-status-pending-text">
              <Icon icon={Alert02Icon} className="size-[18px] shrink-0" />
              <span className="min-w-0 flex-1">
                {t("empty", { count: empty.length, first: empty[0], second: empty[1] ?? "", rest: empty.length - 1, person: displayName(person) })}
              </span>
              <Link href={personHref(person.id)} className="shrink-0 font-medium hover:underline">
                {t("openProfile")}
              </Link>
            </div>
          )}
        </div>
        <div className="flex min-h-0 flex-1 flex-col bg-canvas">
          {pdf.error ? (
            <ErrorState error={pdf.error} title={t("error")} onRetry={() => void pdf.refetch()} />
          ) : url ? (
            <PdfViewer src={url} title={t("title")} layout="stage" className="flex-1" />
          ) : (
            <div className="flex flex-1 items-center justify-center">
              <NodRing size="md" />
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
