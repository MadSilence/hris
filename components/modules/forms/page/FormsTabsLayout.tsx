"use client";

import { ReactNode, useState } from "react";
import Link from "next/link";
import { Add01Icon, SentIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";
import { Tabs, TabsList, TabsTrigger } from "@/components/desact/tabs";
import PageTitle from "@/components/layout/PageTitle";
import { useComingBack } from "@/components/modules/archive";
import { useForms, useSendings } from "../hooks";
import { SendFormDialog } from "../send";
import { newFormHref, useCategoryChip } from "./FormsPageContainer";

const TABS = [
  { id: "forms", href: "/forms" },
  { id: "sent", href: "/forms/sent" },
] as const;

/**
 * Forms and Sent under one heading. A page below them (the editor, a sending's answers, a form being filled in) has
 * the screen to itself, so the counts are read only while a tab shows.
 */
export function FormsTabsLayout({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const active = TABS.find((tab) => pathname === tab.href);
  if (!active) return <>{children}</>;
  return <FormsTabs active={active.id}>{children}</FormsTabs>;
}

function FormsTabs({ active, children }: { active: (typeof TABS)[number]["id"]; children: ReactNode }) {
  const t = useTranslations("forms");
  const forms = useForms();
  const sendings = useSendings();
  const back = useComingBack("FORM_UNARCHIVE");
  const arriving = [...back].filter((id) => !forms.data?.some((f) => f.id === id)).length;
  const counts = { forms: forms.data && forms.data.length + arriving, sent: sendings.data?.length };
  const [sending, setSending] = useState(false);
  const [category] = useCategoryChip();

  return (
    <div className="flex w-full flex-col gap-5">
      <div className="flex items-center justify-between gap-4">
        <PageTitle>{t("layout.title")}</PageTitle>
        <PermissionGate resource="FORMS.FORM" action="EDIT">
          {active === "forms" ? (
            <Button asChild>
              <Link href={newFormHref(category)} className="no-underline">
                <Icon icon={Add01Icon} size="sm" />
                {t("addForm")}
              </Link>
            </Button>
          ) : (
            <Button type="button" onClick={() => setSending(true)}>
              <Icon icon={SentIcon} size="sm" />
              {t("sendAForm")}
            </Button>
          )}
        </PermissionGate>
      </div>
      <Tabs value={active} className="w-full">
        <TabsList>
          {TABS.map((tab) => (
            <TabsTrigger key={tab.id} value={tab.id} asChild className="flex items-center gap-1.5">
              <Link href={tab.href} className="no-underline">
                {t(`layout.tabs.${tab.id}`)}
                {counts[tab.id] !== undefined && <span className="font-normal tabular-nums opacity-80">{counts[tab.id]}</span>}
              </Link>
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>
      {children}
      <SendFormDialog open={sending} onOpenChange={setSending} form={null} />
    </div>
  );
}
