"use client";

import * as React from "react";

import { PersonalInfoAttributesRow } from "@/components/modules/organization/modules/profile/components/PersonalInfoContainer/components/PersonalInfoAttributesRow/PersonalInfoAttributesRow";
import { choicesToIds } from "@/models/attribute/attributeValue";
import { ATTR_PREFIX } from "./ownFields";
import { SelfDescribedFieldRow } from "./SelfDescribedFieldRow";
import type { OwnFields } from "./useOwnFields";

/** The person's own fields to fill in: what they say about themselves first, then the attributes. */
export const OwnFieldRows: React.FC<{ own: OwnFields }> = ({ own }) => (
  <div className="divide-y divide-divider">
    {own.selfDescribed.map((field) => (
      <SelfDescribedFieldRow
        key={field}
        field={field}
        value={own.values[field]}
        error={own.refusalOf(field)}
        onChange={(v) => own.setValue(field, v)}
      />
    ))}
    {own.attributes.map((attribute) => {
      const key = `${ATTR_PREFIX}${attribute.id}`;
      return (
        <PersonalInfoAttributesRow
          compact
          key={attribute.id}
          attribute={attribute}
          rawValue={choicesToIds(attribute.type, own.values[key])}
          isEdit
          wasFilled={Boolean(own.stored[key])}
          serverError={own.refusalOf(key)}
          onChange={(v) => own.setValue(key, v)}
          onValidityChange={(error) => own.setError(key, error)}
        />
      );
    })}
  </div>
);
