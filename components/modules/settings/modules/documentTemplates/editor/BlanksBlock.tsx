"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import type { Editor } from "@tiptap/react";
import { AiMagicIcon, Cancel01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/desact/select";
import { ActionStatus } from "@/components/models/ActionStatus";
import { useAssistantShown } from "@/components/modules/assistant";
import { useDisplayLocale } from "@/lib/date";
import { cn } from "@/lib/cn";
import { listInSentence } from "@/lib/listInSentence";
import type { LeftOut, TemplateField } from "@/models/documentTemplates";
import { matchBlanksAction } from "../actions";
import { FIELD_GROUPS, isOwnField, useFieldLabel } from "../hooks";
import { fillBlanks, suggestFields, type BlankChoice, type BlankPlace } from "./blanks";

const TO_FILL_IN = "fillIn";
const FIELD_VALUE = "field:";

/** What of the imported file did not come with it, in one sentence. */
export const useLeftOutWords = () => {
  const t = useTranslations("documentTemplates");
  const locale = useDisplayLocale();
  return (leftOut: LeftOut[]): string | null => {
    if (leftOut.length === 0) return null;
    const what = listInSentence(leftOut.map(({ kind, count }) => t(`leftOut.${kind}`, { count })), "conjunction", locale);
    return leftOut.some((one) => one.kind === "HEADER") ? t("blanks.leftOutHeader", { what }) : t("blanks.leftOut", { what });
  };
};

const askedKey = (id: string) => `noddo.templateBlanks.${id}`;
const wasAsked = (id: string) => {
  try {
    return window.sessionStorage.getItem(askedKey(id)) !== null;
  } catch {
    return false;
  }
};
const markAsked = (id: string) => {
  try {
    window.sessionStorage.setItem(askedKey(id), "1");
  } catch {
    // Asked again next time.
  }
};

/** The blanks of an imported text, each with what goes there; in place of the side block until they are dealt with. */
export const BlanksBlock: React.FC<{
  id: string;
  editor: Editor;
  blanks: BlankPlace[];
  fields: TemplateField[];
  leftOut: LeftOut[];
  signer: string | null;
  selected: string | null;
  onSelect: (id: string) => void;
  onDone: () => void;
}> = ({ id, editor, blanks, fields, leftOut, signer, selected, onSelect, onDone }) => {
  const t = useTranslations("documentTemplates.blanks");
  const tTemplates = useTranslations("documentTemplates");
  const label = useFieldLabel();
  const leftOutWords = useLeftOutWords()(leftOut);
  const assistant = useAssistantShown();
  const [chosen, setChosen] = React.useState<Record<string, string>>({});
  const [looking, setLooking] = React.useState(false);

  // As they were when the text was opened: a guess that arrives must not stop its own asking.
  const first = React.useRef(blanks);
  React.useEffect(() => {
    if (!assistant || wasAsked(id) || first.current.some((b) => b.suggestion !== null)) return;
    let left = false;
    setLooking(true);
    matchBlanksAction(first.current.map(({ id: blank, words }) => ({ id: blank, words })))
      .then((result) => {
        if (left || editor.isDestroyed) return;
        markAsked(id);
        if (result.status === ActionStatus.SUCCESS && result.data?.kind === "matched") suggestFields(editor, result.data.fields);
      })
      // Without a guess the person chooses.
      .catch(() => undefined)
      .finally(() => !left && setLooking(false));
    return () => {
      left = true;
    };
  }, [assistant, id, editor]);

  const known = new Set(fields.map((f) => f.key));
  const valueOf = (blank: BlankPlace) => chosen[blank.id] ?? (blank.suggestion && known.has(blank.suggestion) ? FIELD_VALUE + blank.suggestion : "");
  const groups = [
    ...FIELD_GROUPS.map((g) => ({ id: g.id, keys: g.keys.filter((key) => known.has(key)) as string[] })),
    { id: "own" as const, keys: fields.map((f) => f.key).filter(isOwnField) },
  ].filter((g) => g.keys.length > 0);

  const finish = (choiceOf: (blank: BlankPlace) => BlankChoice) => {
    fillBlanks(editor, new Map(blanks.map((b) => [b.id, choiceOf(b)])), signer);
    onDone();
  };

  return (
    <aside aria-label={t("title", { count: blanks.length })} className="flex max-h-full w-[348px] shrink-0 flex-col self-start overflow-y-auto rounded-panel bg-card px-[18px] py-5 shadow-bar">
      <h2 className="flex items-center gap-1.5 text-record font-semibold text-primary">
        <Icon icon={AiMagicIcon} className="size-[18px] text-accent" />
        {t("title", { count: blanks.length })}
      </h2>
      <p role="status" className="mt-0.5 text-label font-normal text-secondary">
        {looking ? t("looking") : assistant ? t("suggests") : t("without")}
      </p>
      <ul className="mt-5 flex flex-col gap-1">
        {blanks.map((blank) => {
          const words = [blank.before, blank.text, blank.after].filter(Boolean).join(" ");
          return (
            <li
              key={blank.id}
              onPointerDown={() => onSelect(blank.id)}
              onFocusCapture={() => selected !== blank.id && onSelect(blank.id)}
              className={cn("-mx-2 flex flex-col gap-1.5 rounded-tint p-2", selected === blank.id && "bg-accent-subtle")}
            >
              <span className="truncate text-label font-normal text-secondary">{words}</span>
              <span className="flex items-center gap-1">
                <Select value={valueOf(blank)} onValueChange={(value) => setChosen((held) => ({ ...held, [blank.id]: value }))}>
                  <SelectTrigger aria-label={t("field", { words })} className="min-w-0 flex-1">
                    <SelectValue placeholder={t("choose")} />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={TO_FILL_IN}>{tTemplates("block.fillIn")}</SelectItem>
                    {groups.map((g) => (
                      <SelectGroup key={g.id}>
                        <SelectLabel>{tTemplates(`group.${g.id}`)}</SelectLabel>
                        {g.keys.map((key) => (
                          <SelectItem key={key} value={FIELD_VALUE + key}>
                            {label(key)}
                          </SelectItem>
                        ))}
                      </SelectGroup>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  type="button"
                  variant="ghost"
                  size="icon-sm"
                  aria-label={t("leave", { words })}
                  title={t("leave", { words })}
                  className="shrink-0 text-secondary"
                  onClick={() => {
                    fillBlanks(editor, new Map([[blank.id, null]]), signer);
                    if (blanks.length === 1) onDone();
                  }}
                >
                  <Icon icon={Cancel01Icon} size="sm" />
                </Button>
              </span>
            </li>
          );
        })}
      </ul>
      {leftOutWords && <p className="mt-5 text-label font-normal text-tertiary">{leftOutWords}</p>}
      <div className="mt-5 flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={() => finish(() => null)}>
          {t("skip")}
        </Button>
        <Button
          type="button"
          disabled={looking}
          onClick={() =>
            finish((blank) => {
              const value = valueOf(blank);
              return value === "" ? null : value === TO_FILL_IN ? "fillIn" : { field: value.slice(FIELD_VALUE.length) };
            })
          }
        >
          {t("fill")}
        </Button>
      </div>
    </aside>
  );
};
