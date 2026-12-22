"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Input } from "@/components/desact/input";
import type { AttributeType } from "@/models/attribute";
import { AddLink } from "./AddLink";
import { guessType } from "./guessType";
import { TypePicker } from "./TypePicker";

/** What is being typed into a section and is not a field yet. */
export type Typing = {
  section: string;
  name: string;
  /** Picked by hand; null while the name says it. */
  type: AttributeType | null;
};

export const typingType = (typing: Typing): AttributeType => typing.type ?? guessType(typing.name);

/** Under a section's fields: a name, Enter, and the next one. */
export const AddField: React.FC<{
  section: string;
  typing: Typing | null;
  onTyping: (typing: Typing | null) => void;
  /** Enter: what was typed becomes a field. */
  onAdd: () => void;
}> = ({ section, typing, onTyping, onAdd }) => {
  const t = useTranslations("settings.profileFields");
  const hintId = React.useId();
  if (typing?.section !== section) {
    return (
      <div className="flex min-h-11 items-center">
        <AddLink label={t("addField")} onClick={() => onTyping({ section, name: "", type: null })} />
      </div>
    );
  }
  return (
    <div
      onKeyDown={(event) => {
        if (event.key !== "Escape" || event.defaultPrevented) return;
        event.preventDefault();
        onTyping(null);
      }}
    >
      <div className="flex items-center gap-4 pt-1.5">
        <Input
          autoFocus
          value={typing.name}
          maxLength={120}
          aria-label={t("newField")}
          aria-describedby={hintId}
          onChange={(event) => onTyping({ ...typing, name: event.target.value })}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            if (typing.name.trim()) onAdd();
          }}
          className="w-[200px] shrink-0"
        />
        <TypePicker value={typingType(typing)} label={typing.name} onChange={(type) => onTyping({ ...typing, type })} className="w-[180px]" />
      </div>
      <p id={hintId} className="pt-2 pb-2.5 pl-[216px] text-label font-normal text-secondary @max-[760px]/page:pl-0">{t("addHint")}</p>
    </div>
  );
};
