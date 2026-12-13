"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import SettingsPageHeader from "@/components/layout/SettingsPageHeader/SettingsPageHeader";
import PageDescription from "@/components/ui/PageDescription/PageDescription";
import { PageGate } from "@/components/auth/PageGate";
import { TemplatesCatalogue } from "@/components/modules/settings/modules/templates";
import type { TemplateKind } from "@/api/modules/templates/dto";

const KINDS: TemplateKind[] = ["FIELD_SET", "ROLE", "PROCESS", "REVIEW_FORM"];

/**
 * Settings → General → Templates. Readable to whoever may see roles, attributes or lifecycle templates; the list holds
 * only the kinds the reader may apply.
 */
// `useSearchParams` (the kind the attributes page links with) needs a Suspense boundary under the App Router.
export default function TemplatesSettingsPage() {
  return (
    <Suspense fallback={null}>
      <TemplatesSettings/>
    </Suspense>
  );
}

function TemplatesSettings() {
  const kindParam = useSearchParams().get("kind");
  const kind = KINDS.find((k) => k === kindParam);
  const t = useTranslations("settings");
  const tNav = useTranslations("navigation");

  return (
    <PageGate
      anyOf={[
        { resource: "ROLES.ROLE", action: "VIEW" },
        { resource: "PEOPLE.ATTRIBUTES", action: "VIEW" },
        { resource: "PEOPLE.LIFECYCLE_TEMPLATES", action: "VIEW" },
        { resource: "REVIEWS.FORM", action: "VIEW" },
      ]}
    >
      <div className="space-y-6 pb-10">
        <div className="space-y-4">
          <SettingsPageHeader title={tNav("settingsMenu.items.templates")} backHref="/settings"/>
          <PageDescription className="text-body text-tertiary/90">
            {t("templates.description")}
          </PageDescription>
        </div>
        <TemplatesCatalogue kind={kind}/>
      </div>
    </PageGate>
  );
}
