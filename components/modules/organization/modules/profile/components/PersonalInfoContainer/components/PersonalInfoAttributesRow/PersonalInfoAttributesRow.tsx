import * as React from "react";
import { useTranslations } from "next-intl";
import { AttributeFieldInput, AttributeFieldView, attributeFieldError, writtenValueError } from "@/components/modules/attributeField/profile";
import type { Attribute } from "@/models/attribute/Attribute";
import { rowLayout } from "./rowLayout";
import { FieldError, FieldErrorProvider } from "@/components/desact/field-error";
import { RequiredMark } from "@/components/ui/RequiredLabel";

export type PersonalInfoAttributesRowProps = {
  attribute: Attribute;
  rawValue: unknown;

  isEdit?: boolean;
  /**
   * Did this field have a value before the edit started? `required` means "you may not clear it",
   * not "you may not save while it is empty" — a field that arrived empty must not hold the whole
   * profile hostage for everyone who opens it.
   */
  wasFilled?: boolean;
  onChange?: (v: unknown) => void;
  onValidityChange?: (error: string | null) => void;
  /** Why the server refused it; said while the value itself reads right. */
  serverError?: string;
  /** In a narrow column (the welcome, *Finish your profile*): the label takes a share, not a fixed width. */
  compact?: boolean;
};

export const PersonalInfoAttributesRow: React.FC<PersonalInfoAttributesRowProps> = ({
  attribute,
  rawValue,
  isEdit = false,
  wasFilled = false,
  onChange,
  onValidityChange,
  serverError,
  compact = false,
}) => {
  const t = useTranslations("organization");
  const error = isEdit
    ? attributeFieldError(t, attribute, rawValue, wasFilled) ?? writtenValueError(t, attribute, rawValue)
    : null;

  // Report this field's validity up so the container can block Save.
  const onValidityChangeRef = React.useRef(onValidityChange);
  onValidityChangeRef.current = onValidityChange;
  React.useEffect(() => {
    onValidityChangeRef.current?.(error);
  }, [error]);
  React.useEffect(() => () => onValidityChangeRef.current?.(null), []);

  const shown = error ?? serverError;

  return (
    <div className={rowLayout(compact)}>
      <div className="text-body text-tertiary">
        <span>{attribute.name}</span>
        {attribute.required && (
          <RequiredMark />
        )}
        {attribute.description && (
          <p className="mt-0.5 text-hint text-tertiary/80">
            {attribute.description}
          </p>
        )}
      </div>
      <div className="text-body text-primary">
        {!isEdit ? (
          <AttributeFieldView attribute={attribute} rawValue={rawValue}/>
        ) : (
          <FieldErrorProvider shown={Boolean(shown)}>
            <AttributeFieldInput attribute={attribute} rawValue={rawValue} onChange={onChange!} invalid={Boolean(shown)}/>
            <FieldError>{shown}</FieldError>
          </FieldErrorProvider>
        )}
      </div>
    </div>
  );
};
