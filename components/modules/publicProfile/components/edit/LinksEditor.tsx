"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { AddIcon, Cancel01Icon, Link01Icon, Linkedin01Icon } from "@hugeicons/core-free-icons";
import { FieldError } from "@/components/desact/field-error";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { cn } from "@/lib/cn";
import { rowKey } from "@/lib/rowKey";
import type { LinkRow } from "../../lib";

const LinkField: React.FC<{
  icon: IconSvgElement;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  label: string;
  error?: string | null;
  onRemove?: () => void;
  removeLabel?: string;
}> = ({ icon, value, onChange, placeholder, label, error, onRemove, removeLabel }) => {
  const errorId = React.useId();
  return (
    <div className="min-w-0">
      <div className="relative">
        <Icon icon={icon} size="sm" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-tertiary" />
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          aria-label={label}
          aria-invalid={!!error || undefined}
          aria-describedby={error ? errorId : undefined}
          inputMode="url"
          className={cn("pl-9", onRemove && "pr-9")}
        />
        {onRemove && (
          <button
            type="button"
            aria-label={removeLabel}
            onClick={onRemove}
            className="absolute top-1/2 right-2 flex size-6 -translate-y-1/2 items-center justify-center rounded-control text-tertiary hover:bg-subtle hover:text-primary"
          >
            <Icon icon={Cancel01Icon} className="size-3.5" />
          </button>
        )}
      </div>
      <FieldError id={errorId}>{error}</FieldError>
    </div>
  );
};

/**
 * Links in Edit: LinkedIn always has its own field; any other link is a field with ×, added with "Add link". A field
 * that is no link turns red once Save was tried.
 */
export const LinksEditor: React.FC<{
  linkedin: string;
  links: LinkRow[];
  onLinkedinChange: (value: string) => void;
  onLinksChange: (value: LinkRow[]) => void;
  linkedinError?: boolean;
  /** The keys of the rows that are no link. */
  badLinks?: string[];
}> = ({ linkedin, links, onLinkedinChange, onLinksChange, linkedinError, badLinks = [] }) => {
  const t = useTranslations("publicProfile");
  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-2 gap-x-4 gap-y-3 @max-[1240px]/page:grid-cols-1">
        <LinkField
          icon={Linkedin01Icon}
          value={linkedin}
          onChange={onLinkedinChange}
          placeholder={t("edit.linkedinPlaceholder")}
          label={t("edit.linkedin")}
          error={linkedinError ? t("edit.notALink") : null}
        />
        {links.map((row) => (
          <LinkField
            key={row.key}
            icon={Link01Icon}
            value={row.value}
            onChange={(value) => onLinksChange(links.map((r) => (r.key === row.key ? { ...r, value } : r)))}
            placeholder={t("edit.linkPlaceholder")}
            label={t("edit.link")}
            error={badLinks.includes(row.key) ? t("edit.notALink") : null}
            onRemove={() => onLinksChange(links.filter((r) => r.key !== row.key))}
            removeLabel={t("edit.removeLink")}
          />
        ))}
      </div>
      <button
        type="button"
        onClick={() => onLinksChange([...links, { key: rowKey(), value: "" }])}
        className="inline-flex items-center gap-1.5 self-start text-label text-accent-text hover:underline"
      >
        <Icon icon={AddIcon} size="sm" />
        {t("edit.addLink")}
      </button>
    </div>
  );
};
