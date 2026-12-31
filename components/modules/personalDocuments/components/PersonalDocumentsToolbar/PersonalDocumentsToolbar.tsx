"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Delete02Icon, File02Icon, FileImportIcon, FolderAddIcon, Upload01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger, } from "@/components/desact/dropdown-menu";
import { SearchBox } from "@/components/ui/SearchBox";
import { useHint } from "@/components/modules/hints";

type PersonalDocumentsToolbarProps = {
  search: string;
  onSearchChange: (value: string) => void;
  onUploadFromLocal: () => void;
  /** Absent when no template is published, or the reader may not make a document for this person. */
  onMakeFromTemplate?: () => void;
  /** Absent for those who may not shape this person's folders. */
  onCreateFolder?: () => void;
  /** Hides the Add menu for a reader — the backend would reject the call anyway. */
  canEdit?: boolean;
  /** "Request" beside Add: only for those who may ask the person for documents. */
  onRequest?: () => void;
  /** Trash, a secondary button with its label; absent for those who cannot manage. */
  onOpenTrash?: () => void;
};

/** The tab's toolbar: Search on the left; Trash, Request where it is offered, then Add on the right. */
export const PersonalDocumentsToolbar: React.FC<PersonalDocumentsToolbarProps> = ({
  search,
  onSearchChange,
  onUploadFromLocal,
  onMakeFromTemplate,
  onCreateFolder,
  canEdit = true,
  onRequest,
  onOpenTrash,
}) => {
  const tSigning = useTranslations("signing");
  const t = useTranslations("organization");
  const tTemplates = useTranslations("documentTemplates.make");
  const requestHint = useHint("request-document", Boolean(onRequest));

  return (
    <div className="flex flex-1 items-center gap-3">
      <div className="w-[260px] max-w-full">
        <SearchBox searchIn="documents" value={search} onChange={onSearchChange} />
      </div>

      <div className="ml-auto flex items-center gap-2">
        {onOpenTrash && (
          <Button type="button" variant="secondary" onClick={onOpenTrash}>
            <Icon icon={Delete02Icon} size="sm" />
            {t("documents.container.trash")}
          </Button>
        )}
        {onRequest && (
          <Button type="button" {...requestHint} variant="secondary" onClick={onRequest}>
            <Icon icon={FileImportIcon} size="sm" />
            {tSigning("section.request")}
          </Button>
        )}
        {canEdit && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button glyph="add" type="button">
                {t("documents.container.add")}
              </Button>
            </DropdownMenuTrigger>

            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onUploadFromLocal} className="cursor-pointer">
                <Icon icon={Upload01Icon} size="sm" />
                {t("documents.container.uploadFiles")}
              </DropdownMenuItem>
              {onMakeFromTemplate && (
                <DropdownMenuItem onClick={onMakeFromTemplate} className="cursor-pointer">
                  <Icon icon={File02Icon} size="sm" />
                  {tTemplates("menu")}
                </DropdownMenuItem>
              )}
              {onCreateFolder && (
                <DropdownMenuItem onClick={onCreateFolder} className="cursor-pointer">
                  <Icon icon={FolderAddIcon} size="sm" />
                  {t("documents.container.newFolder")}
                </DropdownMenuItem>
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </div>
  );
};
