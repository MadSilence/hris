"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Alert02Icon, Cancel01Icon, File01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";
import { formatBytes } from "@/lib/formatBytes";
import { noteFileUrl, type NoteFile } from "@/models/notes";

/**
 * A file chip (N01, N06, NX08): 44 high, the 12 corner, a hairline; a 28 tile in berry with the file glyph, the name
 * 13/18 500, and on its right the size — or the upload's progress, or the reason it was not added, in red with a red
 * outline. In the composer it carries an × to take it off.
 */
export const FileChip: React.FC<{
  name: string;
  /** The size, "Uploading… 64%" or the refusal. */
  meta: string;
  href?: string;
  error?: boolean;
  onRemove?: () => void;
  removeLabel?: string;
}> = ({ name, meta, href, error, onRemove, removeLabel }) => {
  const body = (
    <>
      <span className="flex size-7 flex-none items-center justify-center rounded-control bg-tag-berry-bg text-tag-berry-text">
        <Icon icon={error ? Alert02Icon : File01Icon} size="sm" />
      </span>
      <span className="min-w-0 truncate text-label font-medium text-primary">{name}</span>
      <span className={cn("flex-none text-hint", error ? "text-danger" : "text-tertiary")}>{meta}</span>
    </>
  );
  return (
    <span
      className={cn(
        "note-r12 inline-flex h-11 max-w-full items-center gap-2.5 border pr-3.5 pl-2",
        error ? "border-transparent ring-1 ring-danger ring-inset" : "border-divider",
      )}
    >
      {href ? (
        <a href={href} download className="flex min-w-0 items-center gap-2.5 no-underline">
          {body}
        </a>
      ) : (
        body
      )}
      {onRemove && (
        <button
          type="button"
          aria-label={removeLabel}
          onClick={onRemove}
          className="-mr-1 flex size-5 flex-none items-center justify-center rounded-tag text-tertiary hover:bg-mist hover:text-primary"
        >
          <Icon icon={Cancel01Icon} size="sm" className="size-3.5" />
        </button>
      )}
    </span>
  );
};

/** How many pictures are drawn before "+n" (NX04). */
const PREVIEWS = 3;

/**
 * A note's files under its text: documents as chips that wrap (NX04), pictures as previews — two at 220 × 140, more at
 * 160 × 110, the first three and then "+n", which shows the rest (N14, NX04).
 */
export const NoteFiles: React.FC<{ userId: string; files: NoteFile[] }> = ({ userId, files }) => {
  const t = useTranslations("notes");
  const [allPictures, setAllPictures] = React.useState(false);
  const pictures = files.filter((f) => f.image);
  const documents = files.filter((f) => !f.image);
  if (files.length === 0) return null;
  const large = pictures.length <= 2;
  const shown = allPictures || pictures.length <= PREVIEWS + 1 ? pictures : pictures.slice(0, PREVIEWS);
  const hidden = pictures.length - shown.length;
  const tile = large ? "h-[140px] w-[220px]" : "h-[110px] w-40";
  return (
    <div className="mt-2 flex flex-col gap-2">
      {documents.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {documents.map((f) => (
            <FileChip key={f.id} name={f.name} meta={formatBytes(f.size)} href={noteFileUrl(userId, f.id)} />
          ))}
        </div>
      )}
      {pictures.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {shown.map((f) => (
            <a
              key={f.id}
              href={noteFileUrl(userId, f.id)}
              target="_blank"
              rel="noopener noreferrer"
              className={cn("note-r12 block flex-none overflow-hidden border border-divider bg-subtle", tile)}
            >
              {/* eslint-disable-next-line @next/next/no-img-element -- a session-bound route, not a static asset */}
              <img src={noteFileUrl(userId, f.id)} alt={f.name} className="size-full object-cover" loading="lazy" />
            </a>
          ))}
          {hidden > 0 && (
            <button
              type="button"
              onClick={() => setAllPictures(true)}
              className={cn("note-r12 flex flex-none items-center justify-center bg-mist text-card-title font-semibold text-secondary", tile)}
            >
              {t("list.moreFiles", { count: hidden })}
            </button>
          )}
        </div>
      )}
    </div>
  );
};
