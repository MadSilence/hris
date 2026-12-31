"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { EditorContent, type Editor } from "@tiptap/react";
import { useCompanyData } from "@/components/providers/CompanyDataProvider";
import { PAGE } from "./paginate";
import { usePages } from "./usePages";

/** The sheets of the document with the company at the top, as they will be printed; the text runs over them as one. */
export const Paper: React.FC<{
  editor: Editor | null;
  width: number;
  side: number;
  surface?: React.RefObject<HTMLDivElement | null>;
  children?: React.ReactNode;
}> = ({ editor, width, side, surface, children }) => {
  const t = useTranslations("documentTemplates.text");
  const { company } = useCompanyData();
  const pages = usePages(editor);
  const name = company?.name ?? "";

  return (
    <div ref={surface} className="relative" style={{ width, minHeight: pages * PAGE.height + (pages - 1) * PAGE.gap }}>
      {Array.from({ length: pages }, (_, i) => (
        <div
          key={i}
          className="absolute inset-x-0 flex items-end justify-center rounded-control bg-card pb-6 shadow-bar"
          style={{ top: i * (PAGE.height + PAGE.gap), height: PAGE.height }}
        >
          <span className="text-hint text-tertiary tabular-nums">{t("page", { page: i + 1, pages })}</span>
        </div>
      ))}
      {/* Starts where the first sheet does: the text is measured from here. */}
      <div className="relative" style={{ paddingTop: PAGE.padTop, paddingInline: side }}>
        <div className="relative mb-7 flex h-6 items-center gap-2">
          {company?.companyLogo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={company.companyLogo} alt={name} className="h-6 max-w-48 object-contain object-left" />
          ) : (
            <>
              <span className="flex size-6 items-center justify-center rounded-tag bg-accent text-hint font-semibold text-on-accent">
                {name.slice(0, 1).toUpperCase()}
              </span>
              <span className="truncate text-body font-semibold text-primary">{name}</span>
            </>
          )}
        </div>
        <EditorContent editor={editor} />
        {children}
      </div>
    </div>
  );
};
