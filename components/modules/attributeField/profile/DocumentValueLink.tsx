"use client";

import { documentService } from "@/components/modules/organization/modules/profile/modules/personalDocuments/services/documentService/documentService";
import { formatBytes } from "@/lib/formatBytes";
import type { DocumentValue } from "@/models/attribute/attributeValue";

/** A Document field as it reads: the file, downloaded on a press, and its size. */
export const DocumentValueLink: React.FC<{ file: DocumentValue }> = ({ file }) => (
  <span className="inline-flex max-w-full items-baseline gap-1.5">
    <a
      href={documentService.getPersonalDocumentDownloadUrl(file.id)}
      download
      className="min-w-0 truncate text-accent-text underline-offset-4 hover:underline"
    >
      {file.name}
    </a>
    {file.sizeBytes != null && <span className="shrink-0 text-tertiary">· {formatBytes(file.sizeBytes)}</span>}
  </span>
);
