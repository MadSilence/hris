"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { UserGroupIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { unitPeopleHref } from "@/components/modules/organization/orgChart/utils/chartView";
import { SearchedPeople } from "@/components/modules/settings/shared/AssignedPeople";

/** Who is in a department and in everything inside it, and which of those each person is in. */
export const DepartmentPeople: React.FC<{ id: string }> = ({ id }) => {
  const t = useTranslations("structure.departments");
  return (
    <SearchedPeople
      kind="departments"
      id={id}
      nobody={t("people.empty")}
      tools={
        <Button asChild variant="secondary" size="sm">
          <Link href={unitPeopleHref("sys:department", id)}>
            <Icon icon={UserGroupIcon} size="sm" className="text-accent-text" />
            {t("openInPeople")}
          </Link>
        </Button>
      }
    />
  );
};
