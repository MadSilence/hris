"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { NodRing } from "@/components/desact/nod";
import { Button } from "@/components/desact/button";

/** Inside an open list: the options are on their way. */
export const ListLoading: React.FC = () => (
  <div className="flex justify-center py-6">
    <NodRing size="md" />
  </div>
);

/** Inside an open list: the options could not be read. */
export const ListError: React.FC<{ onRetry: () => void }> = ({ onRetry }) => {
  const t = useTranslations("automationsSettings");
  return (
    <div className="flex flex-col items-center gap-1 px-3 py-5 text-center text-body text-secondary">
      <span>{t("common.loadError")}</span>
      <Button type="button" variant="link" size="sm" onClick={onRetry}>
        {t("common.retry")}
      </Button>
    </div>
  );
};
