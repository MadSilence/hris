"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ArchiveArrowUpIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";

/** The main action of an archived item's page. */
export const UnarchiveButton: React.FC<{ onClick: () => void; busy?: boolean }> = ({ onClick, busy }) => {
  const t = useTranslations("structure.shared");
  return (
    <Button type="button" disabled={busy} onClick={onClick}>
      <Icon icon={ArchiveArrowUpIcon} size="sm" />
      {t("unarchive")}
    </Button>
  );
};
