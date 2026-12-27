"use client";

import * as React from "react";
import { Checkbox } from "@/components/desact/checkbox";
import { useShortDates } from "@/lib/date";
import { isEmptyValue, parseCheckboxValue } from "@/models/attribute/attributeValue";
import { asPersonRef, CellText, PersonValue } from "./PersonValue";
import { type AttributeFormat, useAttributeText } from "./useAttributeText";

/**
 * A custom field's value as words, by its type — a table cell, or anywhere a person's field is shown read-only (a
 * fill-fields task's window). A value the reader may not see is not sent, so it draws as empty.
 */
export const AttributeValue: React.FC<{ value: unknown; type: string; label: string; format?: AttributeFormat }> = ({
  value,
  type,
  label,
  format,
}) => {
  const textOf = useAttributeText();
  const dates = useShortDates();
  if (type === "PERSON") return <PersonValue value={asPersonRef(value)} raw={value} />;
  // Nobody has answered yet, which is not a No.
  if (isEmptyValue(value)) return null;
  if (type === "CHECKBOX") return <Checkbox checked={parseCheckboxValue(value)} disabled aria-label={label} />;
  if (type === "DATE" && !format?.dateHideYear) return <CellText value={typeof value === "string" ? dates.date(value) : null} dim />;
  return <CellText value={textOf(type, value, format)} dim={type === "DATE"} />;
};
