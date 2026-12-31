"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import type { DocumentSendingDTO } from "@/api/modules/documentSendings/dto";

/** Whom a sending went to: everyone, the one person, the group by its filter's words, or how many. */
export const useSentTo = () => {
  const t = useTranslations("documentSendings.row");
  return React.useCallback(
    (sending: Pick<DocumentSendingDTO, "to" | "person" | "toLabel" | "total">): string =>
      sending.to === "EVERYONE"
        ? t("everyone")
        : (sending.to === "PERSON" && sending.person?.name) || sending.toLabel || t("people", { count: sending.total }),
    [t],
  );
};
