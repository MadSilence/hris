"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Skeleton } from "@/components/desact/skeleton";
import SettingsTrail from "@/components/layout/SettingsTrail";
import { useAssistant, useAssistantPageFacts } from "@/components/modules/assistant";
import { withBlockIds } from "@/components/modules/hub/document";
import type { DocumentTemplate } from "@/models/documentTemplates";
import { TEMPLATES_HREF } from "../shared";
import { useTemplateFields } from "../hooks";
import { fitPage } from "./fitPage";
import { Paper } from "./Paper";
import { TextFactsContext, type TextFacts } from "./TextContext";
import { startingDoc } from "./templateText";
import { useRoom } from "./useRoom";
import { useTemplateText } from "./useTemplateText";

/** The text as noddo AI writes it: read only, growing as it comes. */
export const WritingTemplate: React.FC<{ template: DocumentTemplate; well: string }> = ({ template, well }) => {
  const t = useTranslations("documentTemplates");
  const { open } = useAssistant();
  useAssistantPageFacts({ name: template.name });
  const fields = useTemplateFields(null);
  const area = React.useRef<HTMLDivElement>(null);
  const { width, side, scale } = fitPage(useRoom(area), open);
  const editor = useTemplateText({ body: template.draftBody, openKey: "writing", editable: false });
  React.useEffect(() => {
    if (editor) editor.commands.setContent(withBlockIds(startingDoc(template.draftBody)) as Record<string, unknown>, { emitUpdate: false });
  }, [editor, template.draftBody]);
  const facts = React.useMemo<TextFacts>(
    () => ({ fieldKeys: fields.data ? new Set(fields.data.map((f) => f.key)) : null, signers: template.signers, names: template.signerNames, openAt: null }),
    [fields.data, template.signers, template.signerNames],
  );
  return (
    <>
      <header className="shrink-0">
        <SettingsTrail steps={[{ label: t("title"), href: TEMPLATES_HREF }]} current={template.name} />
        <div className="mt-1.5 flex min-h-10 items-center gap-4">
          <h1 className="min-w-0 truncate font-heading text-page-title-lg text-primary">{template.name}</h1>
          <span role="status" className="ml-auto shrink-0 text-label font-normal text-tertiary">
            {t("writing.status")}
          </span>
        </div>
      </header>
      <TextFactsContext.Provider value={facts}>
        <div className={well} aria-busy="true">
          <div ref={area} className="min-w-0 flex-1 overflow-auto [scrollbar-gutter:stable]">
            <div className="mx-auto w-fit pt-6 pb-10" style={{ zoom: scale }}>
              <Paper editor={editor} width={width} side={side}>
                <div aria-hidden className="mt-7 flex flex-col gap-8">
                  {[0, 1].map((part) => (
                    <div key={part} className="flex flex-col gap-3">
                      <Skeleton className="h-2.5 w-1/3" />
                      <Skeleton className="h-2.5 w-[96%]" />
                      <Skeleton className="h-2.5 w-[88%]" />
                      <Skeleton className="h-2.5 w-[62%]" />
                    </div>
                  ))}
                </div>
              </Paper>
            </div>
          </div>
        </div>
      </TextFactsContext.Provider>
    </>
  );
};
