"use client";

import { useMemo } from "react";
import { useTimeOffPolicySettings } from "../hooks/useTimeOffPolicySettings";
import { policyToWizardValues } from "./wizard";

/** A policy with every part of its settings, as the policy window holds them. */
export const usePolicyValues = (policyId: string) => {
  const { data: settings, error, refetch } = useTimeOffPolicySettings(policyId);
  const values = useMemo(() => (settings ? policyToWizardValues(settings) : null), [settings]);

  return {
    settings,
    values,
    error: settings ? null : error,
    retry: () => void refetch(),
  };
};
