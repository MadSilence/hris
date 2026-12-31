"use client";

import * as React from "react";
import { useQuery } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import type { SendingPersonRef, SendingPersonRow } from "@/api/modules/documentSendings/dto";
import type { EnvelopeDTO } from "@/api/modules/signing/dto";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { NodRing } from "@/components/desact/nod";
import { ErrorState } from "@/components/feedback/ErrorState";
import { documentService } from "@/components/modules/personalDocuments/services/documentService";
import { SigningPanel } from "@/components/modules/signing/components/SigningPanel";
import { useEnvelopesForPerson } from "@/components/modules/signing/hooks/useSigning";
import { PdfViewer } from "@/components/ui/PdfViewer";
import { useBlobUrl } from "@/components/hooks/useBlobUrl";

/** One person's own copy with its Signing panel beside it. */
export const PersonCopyWindow: React.FC<{
  row: SendingPersonRow & { person: SendingPersonRef };
  title: string;
  mayManage: boolean;
  onClose: () => void;
  onChanged: () => void;
  onSendAgain: (envelope: EnvelopeDTO) => void;
}> = ({ row, title, mayManage, onClose, onChanged, onSendAgain }) => {
  const t = useTranslations("documentSendings");
  const envelopes = useEnvelopesForPerson(row.person.id);
  const envelope = envelopes.data?.find((e) => e.id === row.envelopeId);
  const file = useQuery<Blob>({
    queryKey: ["DOCUMENT_SENDING", "FILE", row.documentId],
    queryFn: () => documentService.fetchPersonalDocument(row.documentId!),
    enabled: row.documentId !== null,
    retry: false,
    gcTime: 60_000,
  });
  const url = useBlobUrl(file.data);

  return (
    <Dialog open onOpenChange={(next) => !next && onClose()}>
      <DialogContent size="lg" className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-[1240px]">
        <DialogHeader className="pr-8">
          <DialogTitle className="truncate">{title}</DialogTitle>
          <DialogDescription>{row.person.name}</DialogDescription>
        </DialogHeader>
        <div className="flex min-w-0 flex-col gap-4 lg:flex-row">
          <div className="min-w-0 flex-1 overflow-hidden rounded-card border border-divider">
            {file.isError || row.documentId === null ? (
              <ErrorState compact error={file.error} title={t("preview.error")} onRetry={() => void file.refetch()} />
            ) : url ? (
              <PdfViewer src={url} title={title} className="h-[70vh] w-full" />
            ) : (
              <div className="grid h-[70vh] place-items-center"><NodRing size="md" /></div>
            )}
          </div>
          <aside className="w-full shrink-0 lg:w-[340px]">
            {envelope ? (
              <SigningPanel envelope={envelope} canSend={mayManage} onChangedAction={onChanged} onSendAgainAction={() => onSendAgain(envelope)} />
            ) : envelopes.isLoading ? (
              <NodRing size="sm" />
            ) : (
              <ErrorState compact error={envelopes.error} title={t("page.error")} onRetry={() => void envelopes.refetch()} />
            )}
          </aside>
        </div>
      </DialogContent>
    </Dialog>
  );
};
