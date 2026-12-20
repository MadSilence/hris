"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Cancel01Icon, Tick02Icon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/desact/icon";
import { cn } from "@/lib/cn";
import { PASSWORD_MIN_LENGTH } from "./passwordRules";

/**
 * The rule a new password has to meet, judged as the person types: grey until they start, red while it is not met,
 * green once it is. Length is the only rule that can be judged in the browser: whether a password is one that many
 * people use is the server's answer on submit.
 */
export const PasswordRuleTicks: React.FC<{ id?: string; value: string }> = ({ id, value }) => {
  const t = useTranslations("auth");
  const met = value.length >= PASSWORD_MIN_LENGTH;
  const state = value === "" ? "untouched" : met ? "met" : "unmet";
  return (
    <p
      id={id}
      data-state={state}
      className={cn(
        "flex items-center gap-1.5 text-label font-normal",
        { untouched: "text-tertiary", met: "text-status-approved-text", unmet: "text-danger-text" }[state],
      )}
    >
      <Icon icon={met ? Tick02Icon : Cancel01Icon} size="sm" />
      {t("fields.passwordRuleLength", { count: PASSWORD_MIN_LENGTH })}
    </p>
  );
};
