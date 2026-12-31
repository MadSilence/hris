"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { PersonAvatar } from "@/components/ui/PersonAvatar";
import type { TemplateVersion } from "@/models/documentTemplates";
import { useTemplateChanges } from "../hooks";
import { Paper } from "./Paper";
import { TextFactsContext, type TextFacts } from "./TextContext";
import { useTemplateText } from "./useTemplateText";

/** What stands in the text tools' place while an older version is read. */
export const VersionBar: React.FC<{ version: TemplateVersion; date: string; differs: boolean; onUse?: () => void }> = ({ version, date, differs, onUse }) => {
  const t = useTranslations("documentTemplates.versions");
  return (
    <div className="flex h-12 w-full items-center gap-2 rounded-tint bg-card pr-2 pl-3.5 shadow-bar">
      {version.publishedByName && <PersonAvatar name={version.publishedByName} size={24} />}
      <span className="min-w-0 truncate text-body text-primary">
        {version.publishedByName
          ? t.rich("heading", { date, name: version.publishedByName, b: (chunks) => <b className="font-semibold">{chunks}</b> })
          : <b className="font-semibold">{date}</b>}
      </span>
      <span className="ml-auto flex shrink-0 items-center gap-2.5">
        {differs && (
          <span className="flex items-center gap-2 text-label font-normal text-tertiary">
            <span aria-hidden className="size-3 rounded-glyph bg-accent-muted" />
            {t("different")}
          </span>
        )}
        {onUse && (
          <Button type="button" size="sm" onClick={onUse}>
            {t("use")}
          </Button>
        )}
      </span>
    </div>
  );
};

const VersionText: React.FC<{ version: TemplateVersion; changed: string[]; width: number; side: number }> = ({ version, changed, width, side }) => {
  const editor = useTemplateText({ body: version.body, openKey: `${version.number}`, editable: false, changed });
  return <Paper editor={editor} width={width} side={side} />;
};

/** An older version, for reading; what differs from the saved draft is tinted. */
export const OldVersionText: React.FC<{ id: string; version: TemplateVersion; stamp: string | null; facts: TextFacts; width: number; side: number }> = ({
  id,
  version,
  stamp,
  facts,
  width,
  side,
}) => {
  const changes = useTemplateChanges(id, version.number, stamp);
  const changed = changes.data ?? [];
  const own = React.useMemo(() => ({ ...facts, signers: version.signers, names: version.signerNames, openAt: null, onOpen: undefined }), [facts, version]);
  return (
    <TextFactsContext.Provider value={own}>
      {/* The tint is part of the editor's build, so the answer builds it anew. */}
      <VersionText key={`${version.number}:${changed.join()}`} version={version} changed={changed} width={width} side={side} />
    </TextFactsContext.Provider>
  );
};
