"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Illustration, type Scene } from "@/components/illustrations";
import { ToolWindow as Frame } from "@/components/ui/ToolWindow";

/** The windows of the runs part: Run history and Versions on the left, the run on the right. */
export const ToolWindow: React.FC<Omit<React.ComponentProps<typeof Frame>, "closeLabel">> = ({ placement = "right", ...props }) => {
  const t = useTranslations("automationsRuns");
  return <Frame placement={placement} closeLabel={t("window.close")} {...props} />;
};

/** A window with nothing to show yet: the picture, a title and one line, centred in the window under its header. */
export const WindowEmpty: React.FC<{ scene: Scene; title: string; description: string; action?: React.ReactNode }> = ({
  scene,
  title,
  description,
  action,
}) => (
  <div data-slot="empty-state" className="flex h-full min-h-0 flex-1 flex-col items-center justify-center gap-3 px-5 py-6 text-center">
    <Illustration scene={scene} size="s" />
    <div className="flex max-w-60 flex-col gap-1">
      <p className="text-card-title text-primary">{title}</p>
      <p className="text-body text-tertiary">{description}</p>
    </div>
    {action}
  </div>
);
