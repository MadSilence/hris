"use client";

import * as React from "react";
import Link from "next/link";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { EmptyState } from "@/components/feedback/EmptyState";
import type { Scene } from "@/components/illustrations";
import SettingsTrail, { type SettingsTrailStep } from "@/components/layout/SettingsTrail";

/** A settings page whose thing is gone: said once, in the middle, with the way back to its list. No title, no crumb. */
export const SettingsNotFound: React.FC<{
  scene: Scene;
  /** "Office not found". */
  title: string;
  steps: SettingsTrailStep[];
  /** "Open offices": the last step's page. */
  openLabel: string;
}> = ({ scene, title, steps, openLabel }) => {
  const t = useTranslations("settings");
  return (
    <div className="flex flex-col">
      <SettingsTrail steps={steps} className="-mt-1" />
      <EmptyState
        scene={scene}
        title={title}
        heading
        description={t("maybeDeleted")}
        action={
          <Button asChild variant="secondary">
            <Link href={steps[steps.length - 1]?.href ?? "/settings"}>{openLabel}</Link>
          </Button>
        }
      />
    </div>
  );
};
