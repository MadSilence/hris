"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import type { SendingAudiencePreview } from "@/api/modules/documentSendings/dto";
import { ApiError } from "@/components/clients/exceptions";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { NodRing } from "@/components/desact/nod";
import { useDebouncedValue } from "@/components/hooks/useDebouncedValue";
import { Illustration } from "@/components/illustrations";
import { PdfViewer } from "@/components/ui/PdfViewer";
import { PersonAvatar } from "@/components/ui/PersonAvatar";
import { errorCodes } from "@/lib/errors/codes";
import { useSendingCopy } from "../hooks";
import { useLeftOutReason } from "../lib/leftOutReason";
import { useBlobUrl } from "@/components/hooks/useBlobUrl";

/** The refusals that say why this person's copy cannot be made. */
const ABOUT_THE_PERSON: readonly string[] = [
  errorCodes.document.DOCUMENT_TEMPLATE_VALUES_MISSING,
  errorCodes.document.DOCUMENT_ACCESS_DENIED,
];

const Quiet: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="flex size-full flex-col items-center justify-center gap-4 p-6 text-center text-body text-secondary">{children}</div>
);

/** The document as each of the chosen people gets it, one at a time. */
export const CopyPreview: React.FC<{
  template: { id: string; name: string } | null;
  audience: SendingAudiencePreview | undefined;
}> = ({ template, audience }) => {
  const t = useTranslations("documentSendings.preview");
  const reasonOf = useLeftOutReason();
  const [at, setAt] = React.useState(0);
  const people = audience?.people ?? [];
  // Whom the choice reaches may shrink under the place the reader had come to.
  const index = Math.min(at, Math.max(0, people.length - 1));
  const person = people.at(index);
  const shownId = useDebouncedValue(person?.id ?? null, 250);
  const copy = useSendingCopy(template?.id ?? null, shownId);
  const url = useBlobUrl(copy.data);
  const settling = copy.isLoading || shownId !== (person?.id ?? null);

  let body: React.ReactNode;
  if (!template) body = <Quiet><Illustration scene="signing" size="m" /><p>{t("empty")}</p></Quiet>;
  else if (!person) body = <Quiet><Illustration scene="signing" size="m" /><p>{t("nobody")}</p></Quiet>;
  else if (copy.isError && !settling) {
    const refusal = copy.error instanceof ApiError ? copy.error : null;
    body = (
      <Quiet>
        <p role="alert">
          {refusal?.code && ABOUT_THE_PERSON.includes(refusal.code) ? reasonOf({ code: refusal.code, params: refusal.params ?? [] }) : t("error")}
        </p>
      </Quiet>
    );
  } else if (settling || !url) body = <Quiet><NodRing size="md" /><p role="status" className="sr-only">{t("loading")}</p></Quiet>;
  else body = <PdfViewer src={url} title={t("pdfTitle", { title: template.name, name: person.name })} layout="stage" className="size-full bg-canvas" />;

  return (
    <div className="flex h-[460px] min-w-0 shrink-0 flex-col gap-3 md:h-auto md:min-h-0 md:flex-1 md:shrink">
      {template && person && (
        <div className="flex h-8 shrink-0 items-center gap-2">
          <span className="shrink-0 text-label font-normal text-tertiary max-sm:hidden">{t("shownFor")}</span>
          <PersonAvatar name={person.name} avatarUrl={person.avatarUrl} size={24} />
          <span className="min-w-0 truncate text-body font-medium text-primary">{person.name}</span>
          <div className="ml-auto flex shrink-0 items-center gap-2">
            <Button type="button" variant="secondary" size="icon-sm" aria-label={t("previous")} disabled={index === 0} onClick={() => setAt(index - 1)}>
              <Icon icon={ArrowLeft01Icon} size="sm" />
            </Button>
            <span className="text-label font-normal text-tertiary tabular-nums">{t("position", { index: index + 1, count: audience?.count ?? people.length })}</span>
            <Button type="button" variant="secondary" size="icon-sm" aria-label={t("next")} disabled={index >= people.length - 1} onClick={() => setAt(index + 1)}>
              <Icon icon={ArrowRight01Icon} size="sm" />
            </Button>
          </div>
        </div>
      )}
      <div className="min-h-0 flex-1 overflow-hidden rounded-card bg-canvas">{body}</div>
    </div>
  );
};
