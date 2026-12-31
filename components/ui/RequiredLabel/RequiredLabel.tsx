"use client";

import * as React from "react";
import { FieldMark } from "@/components/desact/field-mark";
import { Label } from "@/components/desact/label";

/** The mark of a field that must be filled, for a label that is not a `RequiredLabel`. */
export const RequiredMark: React.FC<{ className?: string; sometimes?: boolean }> = (props) => <FieldMark required {...props} />;

/**
 * A field label that says whether the field must be filled, when its form marks that group. `required={false}` is a field
 * that may stay empty; left out, the label says nothing — a choice that always has a value.
 */
export const RequiredLabel: React.FC<{
  id?: string;
  htmlFor?: string;
  required?: boolean;
  sometimes?: boolean;
  children: React.ReactNode;
  className?: string;
}> = ({ id, htmlFor, required, sometimes, children, className }) => (
  <Label id={id} htmlFor={htmlFor} className={className}>
    {children}
    {required !== undefined && <FieldMark required={required} sometimes={sometimes} />}
  </Label>
);
