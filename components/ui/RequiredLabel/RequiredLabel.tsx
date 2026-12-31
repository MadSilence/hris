"use client";

import * as React from "react";
import { Label } from "@/components/desact/label";
import { cn } from "@/lib/cn";

/**
 * The star after a required field's label. Always Wine, whatever the company's accent: it marks a rule of the form, not
 * the brand. Drawn by the stylesheet, so the label's own words stay the field's name.
 */
export const RequiredMark: React.FC<{ className?: string }> = ({ className }) => (
  <span aria-hidden className={cn("ml-1 font-semibold text-required-mark after:content-['*']", className)} />
);

/**
 * A field label that stars a **required** field: one that must be filled for the form to be sent. An optional field says
 * nothing.
 */
export const RequiredLabel: React.FC<{
  htmlFor?: string;
  required?: boolean;
  children: React.ReactNode;
  className?: string;
}> = ({ htmlFor, required = false, children, className }) => (
  <Label htmlFor={htmlFor} className={className}>
    {children}
    {required && <RequiredMark />}
  </Label>
);
