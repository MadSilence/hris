"use client";

import * as React from "react";
import type { Editor } from "@tiptap/react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { FieldError } from "@/components/desact/field-error";
import { DatePicker } from "@/components/ui/DatePicker";
import { FieldValueInput } from "@/components/ui/FieldValueInput";
import { useDateStyle, useDisplayLanguage, useDisplayLocale } from "@/lib/date";
import type { TemplateField, TemplateReadiness, TemplateSigner, TypedValues } from "@/models/documentTemplates";
import { SIDE } from "../editor/fitPage";
import { PAGE } from "../editor/paginate";
import { Paper } from "../editor/Paper";
import { PointerWindow } from "../editor/PointerWindow";
import { TextFactsContext, type PersonValue, type TextFacts } from "../editor/TextContext";
import { useTemplateText } from "../editor/useTemplateText";
import { useFieldLabel } from "../hooks";
import { isBlank, typedText, type TypedValue } from "./typedValues";

/** The width the window has for the page; the page is scaled to it whole, so its lines break where the printed ones do. */
export const DOCUMENT_WIDTH = 700;

/** Where a field first stands in the text. */
export const placeOfField = (editor: Editor, key: string): number | null => {
  let found: number | null = null;
  editor.state.doc.descendants((node, at) => {
    if (found === null && node.type.name === "field" && node.attrs.key === key) found = at;
    return found === null;
  });
  return found;
};

const FillInWindow: React.FC<{ field: TemplateField; label: string; firstName: string; onSave: (value: TypedValue) => void; onCancel: () => void }> = ({
  field,
  label,
  firstName,
  onSave,
  onCancel,
}) => {
  const t = useTranslations("documentTemplates.forPerson");
  const [value, setValue] = React.useState<TypedValue>("");
  const [tried, setTried] = React.useState(false);
  const id = React.useId();
  const error = tried && isBlank(value) ? t("need") : null;
  // An input hands back what its kind of field is; the server reads text, and a list of ids for several choices.
  const change = (next: unknown) => setValue(Array.isArray(next) ? next.map(String) : next == null ? "" : String(next));
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(event) => {
        event.preventDefault();
        // The window stands inside the page's own window, which must not hear this submit.
        event.stopPropagation();
        setTried(true);
        if (!isBlank(value)) onSave(value);
      }}
    >
      <div className="flex flex-col gap-2">
        <label htmlFor={id} className="text-label font-medium text-secondary">
          {label}
        </label>
        {field.type === "DATE" ? (
          <DatePicker id={id} ariaLabel={label} className="w-full" value={typeof value === "string" ? value : ""} onChange={change} invalid={Boolean(error)} placeholder={t("pickDate")} />
        ) : (
          <FieldValueInput
            id={id}
            aria-label={label}
            type={field.type ?? "TEXT"}
            options={field.options.map((o) => ({ id: o.id, label: o.name }))}
            value={value}
            onChange={change}
            required
            invalid={Boolean(error)}
          />
        )}
        {error ? (
          <FieldError className="mt-0">{error}</FieldError>
        ) : (
          <p className="text-label font-normal text-tertiary">{t(field.fill === "ASKS" ? "asks" : "savedToProfile", { name: firstName })}</p>
        )}
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" size="sm" onClick={onCancel}>
          {t("cancel")}
        </Button>
        <Button type="submit" size="sm">
          {t("saveValue")}
        </Button>
      </div>
    </form>
  );
};

/** The published text as this person's document; a click on an empty place fills it in. */
export const DocumentPage: React.FC<{
  id: string;
  ready: TemplateReadiness;
  firstName: string;
  typed: TypedValues;
  /** The field whose window is open. */
  asking: string | null;
  onAsk: (key: string | null) => void;
  onTyped: (key: string, value: TypedValue) => void;
}> = ({ id, ready, firstName, typed, asking, onAsk, onTyped }) => {
  const t = useTranslations("documentTemplates.forPerson");
  const label = useFieldLabel();
  const locale = useDisplayLocale();
  const language = useDisplayLanguage();
  const dateStyle = useDateStyle();
  const editor = useTemplateText({ body: ready.body, openKey: `${id}.${ready.version}`, editable: false });
  // Which of a field's places was clicked; pressing Save opens the first.
  const [clicked, setClicked] = React.useState<number | null>(null);

  const values = React.useMemo(() => {
    const said = (field: TemplateField): PersonValue => {
      const own = typed[field.key];
      if (field.state === "FILLED") return { state: "FILLED", text: field.value ?? "" };
      if (field.state === "EMPTY" && own !== undefined) return { state: "FILLED", text: typedText(field, own, { locale, language, dateStyle }) };
      const words = { field: label(field.key) };
      if (field.state === "HIDDEN") return { state: "HIDDEN", text: field.key.startsWith("salary.") ? t("salaryHidden") : t("fieldHidden", words) };
      return field.state === "UNKNOWN" ? { state: "UNKNOWN", text: t("fieldGone", words) } : { state: "EMPTY", text: t("isEmpty", words) };
    };
    return new Map(ready.fields.map((field) => [field.key, said(field)]));
  }, [ready, typed, t, label, locale, language, dateStyle]);

  const askable = ready.fields.find((f) => f.key === asking);
  const at = !editor || !askable ? null : clicked !== null && editor.state.doc.nodeAt(clicked)?.attrs.key === askable.key ? clicked : placeOfField(editor, askable.key);

  React.useEffect(() => {
    const dom = editor && at !== null ? editor.view.nodeDOM(at) : null;
    if (dom instanceof HTMLElement) dom.scrollIntoView({ block: "nearest" });
  }, [editor, at]);

  const facts = React.useMemo<TextFacts>(() => {
    // A signer is shown by who they are for this person, so the names go by the signer's own key.
    const signers: TemplateSigner[] = ready.signers.map((s) => ({ key: s.key, order: s.order, label: s.label, kind: s.person ? "USER" : s.kind, userId: s.person ? s.key : null }));
    return {
      fieldKeys: null,
      signers,
      names: Object.fromEntries(ready.signers.flatMap((s) => (s.person ? [[s.key, s.person.name]] : []))),
      openAt: at,
      values,
      onOpen: (place) => {
        const key = editor?.state.doc.nodeAt(place)?.attrs.key;
        setClicked(place);
        if (typeof key === "string") onAsk(key);
      },
    };
  }, [ready, values, at, editor, onAsk]);

  const close = () => {
    setClicked(null);
    onAsk(null);
  };

  return (
    <TextFactsContext.Provider value={facts}>
      <div style={{ zoom: DOCUMENT_WIDTH / PAGE.width }}>
        <Paper editor={editor} width={PAGE.width} side={SIDE} />
      </div>
      {editor && askable && at !== null && (
        <PointerWindow key={askable.key} editor={editor} at={at} label={label(askable.key)} onClose={close}>
          <FillInWindow
            field={askable}
            label={label(askable.key)}
            firstName={firstName}
            onCancel={close}
            onSave={(value) => {
              onTyped(askable.key, value);
              close();
            }}
          />
        </PointerWindow>
      )}
    </TextFactsContext.Provider>
  );
};
