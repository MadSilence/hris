"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import type { Editor } from "@tiptap/react";
import { ArrowDown01Icon, Delete02Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { Label } from "@/components/desact/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/desact/select";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { FILL_IN_KINDS, type FillInKind, type TemplateField, type TemplateSigner } from "@/models/documentTemplates";
import { isOwnField, useFieldLabel, useSignerWho } from "../hooks";
import { FieldList } from "./FieldList";
import { PointerWindow } from "./PointerWindow";
import { SignerPicker, type SignerChoice } from "./SignerPicker";
import { FIELD, FILL_IN, SIGNATURE, TO_WRITE, previousSigner, signWhen } from "./templateText";
import { removeAt, setAttrs, writeAt } from "./textCommands";

const NONE = "none";

const Bin: React.FC<{ label: string; onPress: () => void }> = ({ label, onPress }) => (
  <Button type="button" variant="ghost" size="icon-sm" aria-label={label} title={label} className="-mt-1 ml-auto text-secondary" onClick={onPress}>
    <Icon icon={Delete02Icon} className="size-[18px]" />
  </Button>
);

const SignatureWindow: React.FC<{
  signer: TemplateSigner;
  signers: TemplateSigner[];
  names: Record<string, string>;
  onSigners: (next: TemplateSigner[]) => void;
  onName: (id: string, name: string) => void;
  onRemove: () => void;
}> = ({ signer, signers, names, onSigners, onName, onRemove }) => {
  const t = useTranslations("documentTemplates.signature");
  const who = useSignerWho();
  const id = React.useId();
  const chosen = signer.kind !== "USER" || signer.userId !== null;
  const [picking, setPicking] = React.useState(!chosen);
  const before = previousSigner(signers, signer.key);
  const patch = (change: Partial<TemplateSigner>) => onSigners(signers.map((s) => (s.key === signer.key ? { ...s, ...change } : s)));

  const pick = (choice: SignerChoice) => {
    if (choice.userId) onName(choice.userId, choice.name);
    patch({ kind: choice.kind, userId: choice.userId });
    setPicking(false);
  };

  if (picking) {
    return (
      <div className="flex w-[342px] flex-col gap-2">
        <Label>{t("who")}</Label>
        <SignerPicker signers={signers} current={signer} onPick={pick} />
      </div>
    );
  }
  return (
    <>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${id}-who`}>{t("who")}</Label>
        <button
          id={`${id}-who`}
          type="button"
          aria-haspopup="listbox"
          onClick={() => setPicking(true)}
          className="flex h-9 items-center justify-between gap-2 rounded-control border border-strong bg-card px-3 text-left text-body text-primary outline-none focus-visible:shadow-focus"
        >
          <span className="truncate">{who(signer, names)}</span>
          <Icon icon={ArrowDown01Icon} size="sm" className="text-tertiary" />
        </button>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${id}-label`}>{t("label")}</Label>
        <Input id={`${id}-label`} maxLength={80} value={signer.label ?? ""} onChange={(e) => patch({ label: e.currentTarget.value || null })} />
      </div>
      {before && (
        <div className="flex flex-col gap-2">
          <Label id={`${id}-when`}>{t("when")}</Label>
          <SegmentedControl
            aria-labelledby={`${id}-when`}
            value={before.order === signer.order ? "together" : "after"}
            options={[
              { value: "together", label: t("together") },
              { value: "after", label: <span className="truncate">{t("after", { label: before.label || who(before, names) })}</span> },
            ]}
            onChange={(when) => onSigners(signWhen(signers, signer.key, when))}
          />
        </div>
      )}
      <Bin label={t("delete")} onPress={onRemove} />
    </>
  );
};

const FillInWindow: React.FC<{
  attrs: { name: string | null; kind: FillInKind; signer: string | null; profileField: string | null };
  signers: TemplateSigner[];
  names: Record<string, string>;
  fields: TemplateField[];
  onChange: (attrs: Record<string, unknown>) => void;
  onFirstSigner: (choice: SignerChoice) => void;
  onRemove: () => void;
}> = ({ attrs, signers, names, fields, onChange, onFirstSigner, onRemove }) => {
  const t = useTranslations("documentTemplates.fillIn");
  const who = useSignerWho();
  const label = useFieldLabel();
  const id = React.useId();
  const own = fields.filter((f) => isOwnField(f.key));
  // Nobody signs yet: who fills it in is asked first, and their signature goes to the end of the text.
  if (signers.length === 0) {
    return (
      <div className="flex w-[342px] flex-col gap-2">
        <Label>{t("who")}</Label>
        <SignerPicker signers={signers} onPick={onFirstSigner} />
        <Bin label={t("delete")} onPress={onRemove} />
      </div>
    );
  }
  return (
    <>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${id}-name`}>{t("name")}</Label>
        <Input
          id={`${id}-name`}
          maxLength={80}
          placeholder={t("namePlaceholder")}
          value={attrs.name ?? ""}
          onChange={(e) => onChange({ name: e.currentTarget.value || null })}
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${id}-kind`}>{t("kind")}</Label>
        <Select value={attrs.kind} onValueChange={(kind) => onChange({ kind })}>
          <SelectTrigger id={`${id}-kind`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {FILL_IN_KINDS.map((kind) => (
              <SelectItem key={kind} value={kind}>
                {t(`kinds.${kind}`)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor={`${id}-who`}>{t("who")}</Label>
        <Select value={signers.some((s) => s.key === attrs.signer) ? (attrs.signer ?? "") : ""} onValueChange={(signer) => onChange({ signer })}>
          <SelectTrigger id={`${id}-who`}>
            <SelectValue placeholder={t("choose")} />
          </SelectTrigger>
          <SelectContent>
            {signers.map((s) => (
              <SelectItem key={s.key} value={s.key}>
                {s.label || who(s, names)}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      {own.length > 0 && (
        <div className="flex flex-col gap-2">
          <Label htmlFor={`${id}-field`}>{t("field")}</Label>
          <Select value={attrs.profileField ?? NONE} onValueChange={(key) => onChange({ profileField: key === NONE ? null : key })}>
            <SelectTrigger id={`${id}-field`}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={NONE}>{t("noField")}</SelectItem>
              {own.map((f) => (
                <SelectItem key={f.key} value={f.key}>
                  {label(f.key)}
                </SelectItem>
              ))}
              {attrs.profileField && !own.some((f) => f.key === attrs.profileField) && (
                <SelectItem value={attrs.profileField}>{label(attrs.profileField)}</SelectItem>
              )}
            </SelectContent>
          </Select>
        </div>
      )}
      <Bin label={t("delete")} onPress={onRemove} />
    </>
  );
};

const ToWriteWindow: React.FC<{ hint: string; example: string | null; onAdd: (text: string) => void }> = ({ hint, example, onAdd }) => {
  const t = useTranslations("documentTemplates.toWrite");
  const id = React.useId();
  const [text, setText] = React.useState("");
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(event) => {
        event.preventDefault();
        if (text.trim()) onAdd(text.trim());
      }}
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor={id}>{hint}</Label>
        <Input
          id={id}
          autoFocus
          value={text}
          placeholder={example ? t("example", { example }) : undefined}
          aria-describedby={`${id}-hint`}
          onChange={(event) => setText(event.currentTarget.value)}
        />
        <p id={`${id}-hint`} className="text-label font-normal text-tertiary">
          {t("hint")}
        </p>
      </div>
      <Button type="submit" size="sm" className="self-end" disabled={!text.trim()}>
        {t("add")}
      </Button>
    </form>
  );
};

const GoneWindow: React.FC<{ name: string; refused: boolean; fields: TemplateField[]; onRemove: () => void; onReplace: (key: string) => void }> = ({
  name,
  refused,
  fields,
  onRemove,
  onReplace,
}) => {
  const t = useTranslations("documentTemplates.gone");
  const [replacing, setReplacing] = React.useState(false);
  if (replacing) {
    return (
      <div className="flex max-h-[360px] flex-col gap-4 overflow-y-auto">
        <FieldList fields={fields} autoFocus onPick={onReplace} />
      </div>
    );
  }
  return (
    <>
      <div className="flex flex-col gap-1">
        <p className="text-body font-semibold break-words text-primary">{t("title", { name })}</p>
        <p className="text-label font-normal text-secondary">{refused ? t("hintPublish") : t("hint")}</p>
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" size="sm" onClick={onRemove}>
          {t("remove")}
        </Button>
        <Button type="button" size="sm" onClick={() => setReplacing(true)}>
          {t("replace")}
        </Button>
      </div>
    </>
  );
};

/** The window of whatever stands at `at`; nothing when it is a field that still exists. */
export const TextWindow: React.FC<{
  editor: Editor;
  at: number;
  signers: TemplateSigner[];
  names: Record<string, string>;
  fields: TemplateField[];
  refused: boolean;
  onSigners: (next: TemplateSigner[]) => void;
  onName: (id: string, name: string) => void;
  onFirstSigner: (choice: SignerChoice) => void;
  onClose: () => void;
}> = ({ editor, at, signers, names, fields, refused, onSigners, onName, onFirstSigner, onClose }) => {
  const t = useTranslations("documentTemplates");
  const label = useFieldLabel();
  const node = editor.state.doc.nodeAt(at);
  if (!node) return null;
  const remove = () => {
    onClose();
    removeAt(editor, at);
  };
  const frame = { editor, at, onClose };

  if (node.type.name === SIGNATURE) {
    const signer = signers.find((s) => s.key === node.attrs.signer);
    if (!signer) return null;
    return (
      <PointerWindow key={at} {...frame} label={t("signature.who")} className="w-auto min-w-80">
        <SignatureWindow signer={signer} signers={signers} names={names} onSigners={onSigners} onName={onName} onRemove={remove} />
      </PointerWindow>
    );
  }
  if (node.type.name === FILL_IN) {
    const { name, kind, signer, profileField } = node.attrs as { name: string | null; kind: FillInKind; signer: string | null; profileField: string | null };
    return (
      <PointerWindow key={at} {...frame} label={t("block.fillIn")}>
        <FillInWindow
          attrs={{ name, kind, signer, profileField }}
          signers={signers}
          names={names}
          fields={fields}
          onChange={(attrs) => setAttrs(editor, at, attrs)}
          onFirstSigner={onFirstSigner}
          onRemove={remove}
        />
      </PointerWindow>
    );
  }
  if (node.type.name === TO_WRITE) {
    const { hint, example } = node.attrs as { hint: string; example: string | null };
    return (
      <PointerWindow key={at} {...frame} label={hint} className="w-[300px]">
        <ToWriteWindow
          hint={hint}
          example={example}
          onAdd={(text) => {
            onClose();
            writeAt(editor, at, text);
          }}
        />
      </PointerWindow>
    );
  }
  if (node.type.name === FIELD) {
    const name = label(String(node.attrs.key ?? ""));
    return (
      <PointerWindow key={at} {...frame} label={t("gone.title", { name })} className="w-[336px]">
        <GoneWindow
          name={name}
          refused={refused}
          fields={fields}
          onRemove={remove}
          onReplace={(key) => {
            onClose();
            setAttrs(editor, at, { key });
          }}
        />
      </PointerWindow>
    );
  }
  return null;
};
