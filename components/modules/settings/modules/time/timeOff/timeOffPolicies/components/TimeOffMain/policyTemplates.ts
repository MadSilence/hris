import {
  Globe02Icon, Home01Icon, InfinityCircleIcon, Shield01Icon, Sun03Icon, UserGroupIcon,
} from "@hugeicons/core-free-icons";
import {
  TimeOffPolicyCarryoverExpiryType,
  TimeOffPolicyCarryoverExpiryUnit,
  TimeOffPolicyCarryoverType,
  TimeOffPolicyEntitlementMode,
} from "@/api/modules/timeOff/timeOffPolicies/dto";
import { TimeOffEligibilityDelayUnit } from "@/api/modules/timeOff/timeOffPolicyEligibility/dto";
import type { IconSvgElement } from "@/components/desact/icon";
import type { PolicyWizardValues } from "../wizard";

export type PolicyTemplateId = "small" | "growing" | "countries" | "generous" | "unlimited" | "law";

/** Asking two weeks ahead is what every new policy starts with. */
export const POLICY_TEMPLATES: {
  id: PolicyTemplateId;
  icon: IconSvgElement;
  /** What the settings start with; null for one whose days are a country's law, so a country is picked next. */
  values: Partial<PolicyWizardValues> | null;
}[] = [
  {
    id: "small",
    icon: Home01Icon,
    values: { yearlyQuota: "20", carryoverType: TimeOffPolicyCarryoverType.Limited, carryoverLimit: "5" },
  },
  {
    id: "growing",
    icon: UserGroupIcon,
    values: {
      yearlyQuota: "20",
      entitlementGrantingMode: TimeOffPolicyEntitlementMode.Accrued,
      carryoverType: TimeOffPolicyCarryoverType.Limited,
      carryoverLimit: "5",
      carryoverExpiryType: TimeOffPolicyCarryoverExpiryType.AfterPeriod,
      carryoverExpiryValue: "3",
      carryoverExpiryUnit: TimeOffPolicyCarryoverExpiryUnit.Months,
      eligEnabled: true,
      eligDelayValue: "3",
      eligDelayUnit: TimeOffEligibilityDelayUnit.Months,
    },
  },
  { id: "countries", icon: Globe02Icon, values: null },
  {
    id: "generous",
    icon: Sun03Icon,
    values: {
      yearlyQuota: "30",
      carryoverType: TimeOffPolicyCarryoverType.Unlimited,
      rules: ["advance", "belowZero"],
      allowNegativeBalance: true,
      maxNegativeBalance: "5",
      allowNegativeCarryover: true,
    },
  },
  {
    id: "unlimited",
    icon: InfinityCircleIcon,
    values: { unlimitedQuota: true, rules: ["advance", "headsUp"], headsUpAfterDays: "30" },
  },
  { id: "law", icon: Shield01Icon, values: null },
];
