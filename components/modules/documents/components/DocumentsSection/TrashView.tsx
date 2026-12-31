"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

import { PersonalDocumentsBreadcrumbs } from "@/components/modules/personalDocuments/components/PersonalDocumentsBreadcrumbs/PersonalDocumentsBreadcrumbs";
import { DocumentTrash } from "@/components/modules/personalDocuments/components/PersonalDocumentsTrash";
import { useRefreshDocuments } from "@/components/modules/personalDocuments/hooks/useRefreshDocuments";
import { useInvalidateSigning } from "@/components/modules/signing/hooks/useSigning";
import { SearchBox } from "@/components/ui/SearchBox";
import { useSectionTrash } from "../../hooks/useDocumentsSection";

/** Every deleted file of the people whose documents the reader manages, those of deleted profiles among them. */
export function TrashView({ onBackAction }: { onBackAction: () => void }) {
  const t = useTranslations("organization");
  const [search, setSearch] = React.useState("");
  const trash = useSectionTrash();
  const refresh = useRefreshDocuments();
  const invalidateSection = useInvalidateSigning();
  return (
    <DocumentTrash
      people
      trash={trash}
      search={search}
      toolbar={<div className="w-[260px] max-w-full"><SearchBox searchIn="documents" value={search} onChange={setSearch} /></div>}
      trail={
        <PersonalDocumentsBreadcrumbs
          items={[{ id: null, name: "" }, { id: null, name: t("documents.container.trash") }]}
          onNavigate={onBackAction}
        />
      }
      onBackAction={onBackAction}
      onChangedAction={(rows) => {
        void invalidateSection();
        new Set(rows.flatMap((r) => r.personId ?? [])).forEach(refresh.filesAndTasks);
      }}
    />
  );
}
