"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useUser } from "@/components/hooks/useUser/useUser";
import { useUserFields } from "@/components/modules/organization/hooks/useUserFields/useUserFields";
import { useAttributeGroups } from "@/components/modules/settings/modules/attributes/hooks/AttributeGroup/useAttributeGroups";
import type { AskedDetail } from "@/models/profileChanges";
import { FillInWindow } from "./FillInWindow";

/** "Finish your profile" over the page the reader is on: the same window, with only what noddo's card named. */
export function FinishProfileWindow({ userId, fields, onCloseAction }: {
  userId: string;
  fields: AskedDetail[];
  onCloseAction: () => void;
}) {
  const t = useTranslations("profileChanges");
  const person = useUser(userId);
  const groups = useAttributeGroups();
  const catalogue = useUserFields();
  const attributes = React.useMemo(() => (groups.data ?? []).flatMap((group) => group.attributes), [groups.data]);
  const systemFields = React.useMemo(() => (catalogue.data ?? []).filter((field) => field.isSystem), [catalogue.data]);
  return (
    <FillInWindow
      user={groups.data && catalogue.data ? person.data : undefined}
      asked={fields}
      title={t("finish.title")}
      lead={t("finish.lead")}
      loadError={person.error ?? groups.error ?? catalogue.error}
      attributes={attributes}
      systemFields={systemFields}
      onCloseAction={onCloseAction}
    />
  );
}
