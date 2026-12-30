"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Cancel01Icon, Tick02Icon } from "@hugeicons/core-free-icons";

import { Icon } from "@/components/desact/icon";
import { PASSWORD_MIN_LENGTH } from "./passwordRules";

/**
 * The rule a new password has to meet, judged as the person types: a red cross until it is met, a green tick once it
 * is. Length is the only rule that can be judged in the browser: whether a password is one that many
 * people use is the server's answer on submit.
 */
export const PasswordRuleTicks: React.FC<{ id?: string; value: string }> = ({ id, value }) => {
  const t = useTranslations("auth");
  const met = value.length >= PASSWORD_MIN_LENGTH;
  return (
    <p id={id} data-met={met} className="flex items-center gap-2 text-label font-normal text-secondary">
      <Icon icon={met ? Tick02Icon : Cancel01Icon} size="sm" className={met ? "text-status-approved-text" : "text-danger"} />
      {t("fields.passwordRuleLength", { count: PASSWORD_MIN_LENGTH })}
    </p>
  );
};
