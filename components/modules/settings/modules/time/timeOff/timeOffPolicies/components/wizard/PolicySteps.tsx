"use client";

import { useId, useMemo, type FC, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import {
  Beach02Icon, Cancel01Icon, CheckmarkCircle02Icon, HourglassIcon, InfinityIcon, PlusSignIcon, Rocket01Icon,
} from "@hugeicons/core-free-icons";
import {
  TimeOffPolicyCarryoverExpiryType,
  TimeOffPolicyCarryoverExpiryUnit,
  TimeOffPolicyCarryoverType,
  TimeOffPolicyCountingMode,
  TimeOffPolicyEntitlementMode,
  TimeOffPolicyPeriod,
  TimeOffPolicyRenewalType,
  TimeOffPolicyUnit,
} from "@/api/modules/timeOff/timeOffPolicies/dto";
import { TimeOffAccrualFrequency, TimeOffAccrualTiming } from "@/api/modules/timeOff/timeOffPolicyAccrual/dto";
import { TimeOffEligibilityDelayUnit, TimeOffEligibilityReference } from "@/api/modules/timeOff/timeOffPolicyEligibility/dto";
import { TimeOffCertificateRequirementType, TimeOffRequestUnit, TimeOffRuleBreaks } from "@/api/modules/timeOff/timeOffPolicyRequestRules/dto";
import { Button } from "@/components/desact/button";
import { FieldError } from "@/components/desact/field-error";
import { Input } from "@/components/desact/input";
import { Textarea } from "@/components/desact/textarea";
import { Icon } from "@/components/desact/icon";
import { PolicyColorPicker } from "@/components/ui/PolicyColorPicker";
import { RequiredLabel } from "@/components/ui/RequiredLabel";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { Label } from "@/components/desact/label";
import { useDisplayLanguage, useDisplayLocale } from "@/lib/date";
import { countryName } from "@/models/attribute/managedCatalogs";
import { cn } from "@/lib/cn";
import type { TagColor } from "@/lib/theme/tags";
import { useDaysExample } from "./useDaysExample";
import { comesBitByBit, type PolicyRuleId, type PolicyWizardValues } from "./policyWizardTypes";
import {
  CalendarTile, CarryPicture, Choice, DayPicture, Group, IconTile, MonthsPicture, NumberBox, Pair, PictureCards, Row, RuleChips, Words, YesNo,
} from "./parts";

export type StepProps = {
  values: PolicyWizardValues;
  patch: (change: Partial<PolicyWizardValues>) => void;
};

type RuleProps = StepProps & {
  onAddRule: (rule: PolicyRuleId) => void;
  onRemoveRule: (rule: PolicyRuleId) => void;
};

const useT = () => useTranslations("timeOff.policyWizard");

/** January and December by their short names, the way a wall calendar heads its page. */
const useMonths = (style: "short" | "long") => {
  const locale = useDisplayLocale();
  return useMemo(
    () => Array.from({ length: 12 }, (_, i) => new Intl.DateTimeFormat(locale, { month: style }).format(new Date(2024, i, 1))),
    [locale, style],
  );
};

export const NameStep: FC<StepProps & {
  nameError: string | null;
  usedBy: Partial<Record<TagColor, string[]>>;
  /** The categories to choose from; absent where the policy already has its own for good. */
  categories?: { value: string; label: string }[];
  categoryId?: string;
  onCategory?: (id: string) => void;
}> = ({ values, patch, nameError, usedBy, categories, categoryId, onCategory }) => {
  const t = useT();
  const id = useId();
  return (
    <div className="flex flex-col gap-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <RequiredLabel htmlFor={`${id}-name`} required>{t("name.name")}</RequiredLabel>
          <Input
            id={`${id}-name`}
            value={values.name}
            maxLength={120}
            aria-invalid={nameError !== null}
            placeholder={t("name.namePlaceholder")}
            onChange={(e) => patch({ name: e.currentTarget.value })}
          />
          {nameError ? <FieldError>{nameError}</FieldError> : null}
        </div>
        {categories && onCategory ? (
          <div className="flex flex-col gap-2">
            <Label htmlFor={`${id}-category`}>{t("name.category")}</Label>
            <SearchableSelect
              id={`${id}-category`}
              options={categories}
              value={categoryId ?? null}
              onChange={(next) => next && onCategory(next)}
              findLabel={t("name.findCategory")}
              clearable={false}
            />
          </div>
        ) : null}
      </div>
      <div className="flex flex-col gap-2">
        <span id={`${id}-color`} className="text-label text-primary">{t("name.color")}</span>
        <PolicyColorPicker value={values.color} usedBy={usedBy} onChange={(color) => patch({ color })} aria-labelledby={`${id}-color`} />
      </div>
      <div className="flex flex-col gap-2">
        <RequiredLabel htmlFor={`${id}-description`} required={false}>{t("name.description")}</RequiredLabel>
        <Textarea
          id={`${id}-description`}
          rows={2}
          value={values.description}
          placeholder={t("name.descriptionPlaceholder")}
          onChange={(e) => patch({ description: e.currentTarget.value })}
        />
        <p className="text-hint text-tertiary">{t("name.descriptionHint")}</p>
      </div>
      <div className="flex flex-col items-start gap-2">
        <span className="text-label text-primary">{t("name.seen")}</span>
        <Choice
          label={t("name.seen")}
          options={[
            { value: "name", label: values.name.trim() || t("name.seenName") },
            { value: "away", label: t("name.seenAway") },
          ]}
          value={values.hiddenFromEmployees ? "away" : "name"}
          onChange={(v) => patch({ hiddenFromEmployees: v === "away" })}
        />
      </div>
    </div>
  );
};

const MONTHS_OF: Record<TimeOffPolicyPeriod, number> = {
  [TimeOffPolicyPeriod.Year]: 12,
  [TimeOffPolicyPeriod.HalfYear]: 6,
  [TimeOffPolicyPeriod.Quarter]: 3,
  [TimeOffPolicyPeriod.Month]: 1,
};
const STEPS_OF_PERIOD: { value: TimeOffAccrualFrequency; months: number }[] = [
  { value: TimeOffAccrualFrequency.Weekly, months: 0 },
  { value: TimeOffAccrualFrequency.Monthly, months: 1 },
  { value: TimeOffAccrualFrequency.Quarterly, months: 3 },
  { value: TimeOffAccrualFrequency.HalfYearly, months: 6 },
];

export const DaysStep: FC<RuleProps & { onUnit: (unit: TimeOffPolicyUnit) => void }> = ({
  values, patch, onAddRule, onRemoveRule, onUnit,
}) => {
  const t = useT();
  const months = useMonths("long");
  const example = useDaysExample(values);
  const { unit, unlimitedQuota: noLimit } = values;
  const once = values.renewalType === TimeOffPolicyRenewalType.Manual;
  const bitByBit = comesBitByBit(values);
  const every = once ? "ONCE" : values.period;
  const amount = Number(values.yearlyQuota) || 0;
  const tellAdmins = values.rules.includes("headsUp");
  const firstDays = values.rules.includes("paidFirst");

  const setEvery = (next: TimeOffPolicyPeriod | "ONCE") => {
    if (next === "ONCE") {
      patch({
        renewalType: TimeOffPolicyRenewalType.Manual,
        period: TimeOffPolicyPeriod.Year,
        ...(values.grantingModeLocked ? {} : { entitlementGrantingMode: TimeOffPolicyEntitlementMode.Upfront }),
      });
      return;
    }
    const fits = STEPS_OF_PERIOD.some((one) => one.value === values.accrualFrequency && one.months < MONTHS_OF[next]);
    patch({
      period: next,
      renewalType: once ? TimeOffPolicyRenewalType.YearlyFixedDate : values.renewalType,
      ...(fits ? {} : { accrualFrequency: next === TimeOffPolicyPeriod.Month ? TimeOffAccrualFrequency.Weekly : TimeOffAccrualFrequency.Monthly }),
    });
  };

  return (
    <div className="flex flex-col gap-5">
      <PictureCards
        label={t("days.question")}
        value={noLimit ? "none" : "set"}
        onChange={(v) =>
          patch(v === "none"
            ? { unlimitedQuota: true, period: TimeOffPolicyPeriod.Year }
            : { unlimitedQuota: false })}
        options={[
          {
            value: "set",
            title: t("days.set"),
            text: t("days.setText"),
            caption: amount > 0 ? t("days.setCaption", { amount, unit, every }) : t("days.setCaptionEmpty", { unit }),
            picture: <CalendarTile picked={!noLimit}>{amount > 0 ? t("days.plus", { amount }) : <Icon icon={PlusSignIcon} />}</CalendarTile>,
          },
          {
            value: "none",
            title: t("days.none"),
            text: t("days.noneText"),
            caption: t("days.noneCaption"),
            picture: <IconTile icon={InfinityIcon} />,
          },
        ]}
      />

      {noLimit ? (
        <Row label={t("days.tellAdmins")} wide hint={tellAdmins ? t("days.tellAdminsHint") : undefined}>
          <YesNo
            label={t("days.tellAdmins")}
            yesFirst={false}
            value={tellAdmins}
            onChange={(yes) => (yes ? onAddRule : onRemoveRule)("headsUp")}
          />
          {tellAdmins ? (
            <>
              <Words>{t("after")}</Words>
              <NumberBox label={t("days.tellAfter")} value={values.headsUpAfterDays} onChange={(v) => patch({ headsUpAfterDays: v })} />
              <Words>{t("days.daysAYear")}</Words>
            </>
          ) : null}
        </Row>
      ) : (
        <>
          <Row label={t("days.howMany", { unit })} hint={example}>
            <NumberBox
              wide
              label={t("days.howMany", { unit })}
              value={values.yearlyQuota}
              onChange={(yearlyQuota) => patch({ yearlyQuota })}
              placeholder={t("days.howManyPlaceholder")}
            />
            <Words>{t("days.every")}</Words>
            <Choice
              label={t("days.everyLabel")}
              value={every}
              onChange={setEvery}
              options={[
                { value: TimeOffPolicyPeriod.Year, label: t("days.year") },
                { value: TimeOffPolicyPeriod.HalfYear, label: t("days.halfYear") },
                { value: TimeOffPolicyPeriod.Quarter, label: t("days.quarter") },
                { value: TimeOffPolicyPeriod.Month, label: t("days.month") },
                { value: "ONCE" as const, label: t("days.once"), disabled: values.grantingModeLocked && bitByBit },
              ]}
            />
          </Row>
          {once ? null : (
            <Group title={t("days.when")}>
              <Pair>
                <Row label={t("days.yearStarts")}>
                  <Choice
                    label={t("days.yearStarts")}
                    value={values.renewalType}
                    onChange={(renewalType) => patch({ renewalType })}
                    options={[
                      { value: TimeOffPolicyRenewalType.YearlyFixedDate, label: t("days.onDate") },
                      { value: TimeOffPolicyRenewalType.Anniversary, label: t("days.onStartDate") },
                    ]}
                  />
                </Row>
                <Row label={t("days.theyGet")} hint={values.grantingModeLocked ? t("days.grantingLocked") : undefined}>
                  {values.grantingModeLocked ? (
                    <span className="text-body text-primary">
                      {values.entitlementGrantingMode === TimeOffPolicyEntitlementMode.Accrued ? t("days.bitByBit") : t("days.atOnce")}
                    </span>
                  ) : (
                    <Choice
                      label={t("days.theyGet")}
                      value={values.entitlementGrantingMode}
                      onChange={(entitlementGrantingMode) => patch({ entitlementGrantingMode })}
                      options={[
                        { value: TimeOffPolicyEntitlementMode.Upfront, label: t("days.atOnce") },
                        { value: TimeOffPolicyEntitlementMode.Accrued, label: t("days.bitByBit") },
                      ]}
                    />
                  )}
                </Row>
                {values.renewalType === TimeOffPolicyRenewalType.YearlyFixedDate ? (
                  <Row label={t("days.whichDate")}>
                    <NumberBox
                      label={t("days.whichDay")}
                      value={values.renewalFixedDay}
                      onChange={(renewalFixedDay) => patch({ renewalFixedDay })}
                    />
                    <SearchableSelect
                      aria-label={t("days.whichMonth")}
                      findLabel={t("days.findMonth")}
                      options={months.map((label, i) => ({ value: String(i + 1), label }))}
                      value={values.renewalFixedMonth}
                      onChange={(month) => month && patch({ renewalFixedMonth: month })}
                      clearable={false}
                      className="w-36"
                    />
                  </Row>
                ) : null}
                {bitByBit ? (
                  <>
                    <Row label={t("days.addedEvery")}>
                      <Choice
                        label={t("days.addedEvery")}
                        value={values.accrualFrequency}
                        onChange={(accrualFrequency) => patch({ accrualFrequency })}
                        options={[
                          ...STEPS_OF_PERIOD.filter((one) => one.months < MONTHS_OF[values.period]).map(({ value }) => ({
                            value,
                            label: t("days.step", { step: value }),
                          })),
                          // Kept where a policy already has it; not offered.
                          ...(values.accrualFrequency === TimeOffAccrualFrequency.Annually
                            ? [{ value: TimeOffAccrualFrequency.Annually, label: t("days.year") }]
                            : []),
                        ]}
                      />
                    </Row>
                    <Row label={t("days.addedOn")}>
                      <Choice
                        label={t("days.addedOn")}
                        value={values.accrualTiming}
                        onChange={(accrualTiming) => patch({ accrualTiming })}
                        options={[
                          { value: TimeOffAccrualTiming.StartOfPeriod, label: t("days.firstDay") },
                          { value: TimeOffAccrualTiming.EndOfPeriod, label: t("days.lastDay") },
                        ]}
                      />
                    </Row>
                  </>
                ) : null}
              </Pair>
            </Group>
          )}
        </>
      )}

      <Group title={t("days.countingAndPay")}>
        <Pair>
          <Row label={t("days.countIn")}>
            <Choice
              label={t("days.countIn")}
              value={unit}
              onChange={onUnit}
              options={[
                { value: TimeOffPolicyUnit.Days, label: t("days.inDays") },
                { value: TimeOffPolicyUnit.Hours, label: t("days.inHours") },
              ]}
            />
          </Row>
          <Row label={t("days.whichCount")}>
            <Choice
              label={t("days.whichCount")}
              value={values.countingMode}
              onChange={(countingMode) => patch({ countingMode })}
              options={[
                { value: TimeOffPolicyCountingMode.WorkingDays, label: t("days.workingDays") },
                { value: TimeOffPolicyCountingMode.CalendarDays, label: t("days.calendarDays") },
              ]}
            />
          </Row>
          <div className={cn(firstDays && "lg:col-span-2")}>
            <Row label={t("days.isPaid")} hint={firstDays ? t("days.paidFirstHint") : undefined}>
              <Choice
                label={t("days.isPaid")}
                value={firstDays ? "first" : values.paid ? "paid" : "unpaid"}
                onChange={(next) => {
                  patch({ paid: next !== "unpaid" });
                  if ((next === "first") !== firstDays) (next === "first" ? onAddRule : onRemoveRule)("paidFirst");
                }}
                options={[
                  { value: "paid", label: t("days.paid") },
                  { value: "first", label: t("days.paidFirst") },
                  { value: "unpaid", label: t("days.unpaid") },
                ]}
              />
              {firstDays ? (
                <>
                  <Words>{t("days.paidFirstBefore")}</Words>
                  <NumberBox label={t("days.paidFirst")} value={values.paidFirstDays} onChange={(paidFirstDays) => patch({ paidFirstDays })} />
                  <Words>{t("days.paidFirstAfter")}</Words>
                </>
              ) : null}
            </Row>
          </div>
        </Pair>
      </Group>
    </div>
  );
};

/** The heading, the quiet line while no rule is added, the added ones, and what is left to add. */
const Rules: FC<{
  none: string;
  offered: { id: PolicyRuleId; label: string }[];
  added: readonly PolicyRuleId[];
  onAdd: (rule: PolicyRuleId) => void;
  /** A setting about the rules themselves: over them, and there with none added. */
  first?: ReactNode;
  children: ReactNode;
}> = ({ none, offered, added, onAdd, first, children }) => {
  const t = useT();
  const anyAdded = offered.some((one) => added.includes(one.id));
  const left = offered.filter((one) => !added.includes(one.id));
  return (
    <Group title={t("rules")}>
      {first ? <div className="border-b border-divider pb-4">{first}</div> : null}
      {anyAdded ? null : <p className="-mt-1.5 text-label font-normal text-tertiary">{none}</p>}
      {children}
      {anyAdded && left.length > 0 ? <p className="text-hint text-tertiary">{t("addRule")}</p> : null}
      <RuleChips rules={left} onAdd={onAdd} />
    </Group>
  );
};

const LEFT = 7;

/** Months offered for a time of the company's own, where the law does not ask for more. */
const USUAL_MONTHS = 6;

const HolidayDaysStep: FC<StepProps> = ({ values, patch }) => {
  const t = useT();
  const language = useDisplayLanguage();
  const law = values.takeLaterLaw;
  const country = law ? countryName(law.countryCode, language) : "";
  const own = Number(values.takeLaterMonths) || Math.max(USUAL_MONTHS, law?.months ?? 0);
  return (
    <div className="flex flex-col gap-5">
      <PictureCards
        label={t("balance.holidayQuestion")}
        value={values.takeLaterTerm}
        onChange={(takeLaterTerm) =>
          patch({ takeLaterTerm, ...(takeLaterTerm === "OWN" && values.takeLaterMonths === "" ? { takeLaterMonths: String(own) } : {}) })}
        options={[
          ...(law ? [{
            value: "LAW" as const,
            title: t("balance.asLaw"),
            text: t("balance.asLawText"),
            caption: t("balance.asLawCaption", { country, count: law.months }),
            picture: <MonthsPicture count={law.months} />,
          }] : []),
          {
            value: "OWN" as const,
            title: t("balance.ownTime"),
            text: law ? t("balance.ownTimeText") : t("balance.ownTimeNoLaw"),
            caption: t("balance.ownTimeCaption", { count: own }),
            picture: <MonthsPicture count={own} />,
          },
          {
            value: "NO_LIMIT" as const,
            title: t("balance.endless"),
            text: t("balance.endlessText"),
            caption: t("balance.endlessCaption"),
            picture: <MonthsPicture />,
          },
        ]}
      />
      {values.takeLaterTerm === "OWN" ? (
        <Row
          label={t("balance.useWithin")}
          fit
          hint={law ? t("balance.lawAsks", { country, count: law.months }) : t("balance.lawUnknown")}
        >
          <NumberBox label={t("balance.useWithin")} value={values.takeLaterMonths} onChange={(takeLaterMonths) => patch({ takeLaterMonths })} />
          <Words>{t("balance.afterHoliday", { count: Number(values.takeLaterMonths) || 0 })}</Words>
        </Row>
      ) : null}
    </div>
  );
};

export const BalanceStep: FC<RuleProps> = (props) =>
  props.values.forHolidays ? <HolidayDaysStep {...props} /> : <UsualBalanceStep {...props} />;

const UsualBalanceStep: FC<RuleProps> = ({ values, patch, onAddRule, onRemoveRule }) => {
  const t = useT();
  const short = useMonths("short");
  const { unit, rules } = values;
  if (values.unlimitedQuota) return <p className="text-body text-secondary">{t("balance.noLimit")}</p>;

  const once = values.renewalType === TimeOffPolicyRenewalType.Manual;
  const months: [string, string] = [short[11], short[0]];
  const expires = values.carryoverExpiryType === TimeOffPolicyCarryoverExpiryType.AfterPeriod;
  const some = Math.min(LEFT, Number(values.carryoverLimit) || 5);
  const picture = (type: TimeOffPolicyCarryoverType, moved: number) => (
    <CarryPicture left={LEFT} moved={moved} picked={values.carryoverType === type} months={months} />
  );
  const offered: { id: PolicyRuleId; label: string }[] = [
    ...(comesBitByBit(values) ? [{ id: "balanceLimit" as const, label: t("balance.limit") }] : []),
    { id: "belowZero", label: t("balance.belowZero") },
  ];

  return (
    <div className="flex flex-col gap-5">
      {once ? null : (
        <PictureCards
          label={t("balance.question")}
          value={values.carryoverType}
          onChange={(carryoverType) =>
            patch({
              carryoverType,
              ...(carryoverType === TimeOffPolicyCarryoverType.Limited && values.carryoverLimit === "" ? { carryoverLimit: "5" } : {}),
            })}
          options={[
            {
              value: TimeOffPolicyCarryoverType.None,
              title: t("balance.gone"), text: t("balance.goneText"), caption: t("balance.goneCaption", { left: LEFT }),
              picture: picture(TimeOffPolicyCarryoverType.None, 0),
            },
            {
              value: TimeOffPolicyCarryoverType.Limited,
              title: t("balance.some"), text: t("balance.someText"),
              caption: t("balance.someCaption", { moved: some, gone: LEFT - some }),
              picture: picture(TimeOffPolicyCarryoverType.Limited, some),
            },
            {
              value: TimeOffPolicyCarryoverType.Unlimited,
              title: t("balance.all"), text: t("balance.allText"), caption: t("balance.allCaption", { left: LEFT }),
              picture: picture(TimeOffPolicyCarryoverType.Unlimited, LEFT),
            },
          ]}
        />
      )}
      {!once && values.carryoverType !== TimeOffPolicyCarryoverType.None ? (
        <Group title={t("balance.carryover")} first>
          {values.carryoverType === TimeOffPolicyCarryoverType.Limited ? (
            <Row label={t("balance.howManyMove", { unit })} wide>
              <Words>{t("upTo")}</Words>
              <NumberBox label={t("balance.howManyMove", { unit })} value={values.carryoverLimit} onChange={(carryoverLimit) => patch({ carryoverLimit })} />
              <Words>{t("units", { unit, amount: Number(values.carryoverLimit) || 0 })}</Words>
            </Row>
          ) : null}
          <Row label={t("balance.expire", { unit })} wide>
            <YesNo
              label={t("balance.expire", { unit })}
              yesFirst={false}
              value={expires}
              onChange={(yes) =>
                patch(yes
                  ? { carryoverExpiryType: TimeOffPolicyCarryoverExpiryType.AfterPeriod, carryoverExpiryValue: values.carryoverExpiryValue || "3" }
                  : { carryoverExpiryType: TimeOffPolicyCarryoverExpiryType.Never })}
            />
            {expires ? (
              <>
                <Words>{t("after")}</Words>
                <NumberBox label={t("balance.expireAfter")} value={values.carryoverExpiryValue} onChange={(carryoverExpiryValue) => patch({ carryoverExpiryValue })} />
                <Choice
                  label={t("balance.expireAfterUnit")}
                  value={values.carryoverExpiryUnit}
                  onChange={(carryoverExpiryUnit) => patch({ carryoverExpiryUnit })}
                  options={[
                    ...(values.carryoverExpiryUnit === TimeOffPolicyCarryoverExpiryUnit.Days
                      ? [{ value: TimeOffPolicyCarryoverExpiryUnit.Days, label: t("days.inDays") }]
                      : []),
                    { value: TimeOffPolicyCarryoverExpiryUnit.Months, label: t("timeAtWork.inMonths") },
                    { value: TimeOffPolicyCarryoverExpiryUnit.Years, label: t("timeAtWork.inYears") },
                  ]}
                />
              </>
            ) : null}
          </Row>
        </Group>
      ) : null}

      <Rules
        none={comesBitByBit(values) ? t("balance.noRules") : t("balance.noRulesAtOnce")}
        offered={offered}
        added={rules}
        onAdd={onAddRule}
      >
        {rules.includes("balanceLimit") && comesBitByBit(values) ? (
          <Row label={t("balance.limit")} wide hint={t("balance.limitHint", { unit })} onRemove={() => onRemoveRule("balanceLimit")}>
            <Words>{t("noMoreThan")}</Words>
            <NumberBox label={t("balance.limit")} value={values.accrualCap} onChange={(accrualCap) => patch({ accrualCap })} />
            <Words>{t("balance.inTotal", { unit, amount: Number(values.accrualCap) || 0 })}</Words>
          </Row>
        ) : null}
        {rules.includes("belowZero") ? (
          <>
            <Row label={t("balance.howLow")} wide onRemove={() => onRemoveRule("belowZero")}>
              <Choice
                label={t("balance.howLow")}
                value={values.negativeBalanceCappedByQuota ? "year" : "set"}
                onChange={(v) =>
                  patch(v === "year"
                    ? { negativeBalanceCappedByQuota: true, maxNegativeBalance: "" }
                    : { negativeBalanceCappedByQuota: false, maxNegativeBalance: "5" })}
                options={[
                  { value: "set", label: t("balance.setNumber", { unit }) },
                  { value: "year", label: t("balance.yearsDays", { unit }) },
                ]}
              />
              {values.negativeBalanceCappedByQuota ? null : (
                <>
                  <Words>{t("balance.downTo")}</Words>
                  <NumberBox label={t("balance.downTo")} sign="−" value={values.maxNegativeBalance} onChange={(maxNegativeBalance) => patch({ maxNegativeBalance })} />
                  <Words>{t("units", { unit, amount: Number(values.maxNegativeBalance) || 0 })}</Words>
                </>
              )}
            </Row>
            {once ? null : (
              <Row label={t("balance.belowAtEnd")} wide>
                <Choice
                  label={t("balance.belowAtEnd")}
                  value={values.allowNegativeCarryover ? "move" : "reset"}
                  onChange={(v) => patch({ allowNegativeCarryover: v === "move", ...(v === "reset" ? { negativeCarryoverLimit: "" } : {}) })}
                  options={[
                    { value: "reset", label: t("balance.reset") },
                    { value: "move", label: t("balance.move") },
                  ]}
                />
              </Row>
            )}
          </>
        ) : null}
      </Rules>
    </div>
  );
};

export const RequestsStep: FC<RuleProps> = ({ values, patch, onAddRule, onRemoveRule }) => {
  const t = useT();
  const { unit, rules } = values;
  const always = values.reqCertificateRequirementType === TimeOffCertificateRequirementType.Always;
  const off = (rule: PolicyRuleId) => () => onRemoveRule(rule);
  const row: Partial<Record<PolicyRuleId, ReactNode>> = {
    advance: (
      <Row label={t("requests.advance")} wide onRemove={off("advance")}>
        <Words>{t("atLeast")}</Words>
        <NumberBox label={t("requests.advance")} value={values.reqDefaultNoticeDays} onChange={(v) => patch({ reqDefaultNoticeDays: v })} />
        <Words>{t("requests.daysBefore", { amount: Number(values.reqDefaultNoticeDays) || 0 })}</Words>
      </Row>
    ),
    past: (
      <Row label={t("requests.past")} wide onRemove={off("past")}>
        <Words>{t("upTo")}</Words>
        <NumberBox label={t("requests.past")} value={values.reqPastLimitDays} onChange={(v) => patch({ reqPastLimitDays: v })} />
        <Words>{t("requests.daysBack", { amount: Number(values.reqPastLimitDays) || 0 })}</Words>
      </Row>
    ),
    shortest: (
      <Row label={t("requests.shortest")} wide onRemove={off("shortest")}>
        <Words>{t("atLeast")}</Words>
        <NumberBox label={t("requests.shortest")} value={values.reqMinDurationPerRequest} onChange={(v) => patch({ reqMinDurationPerRequest: v })} />
        <Words>{t("units", { unit, amount: Number(values.reqMinDurationPerRequest) || 0 })}</Words>
      </Row>
    ),
    longest: (
      <Row label={t("requests.longest")} wide onRemove={off("longest")}>
        <Words>{t("upTo")}</Words>
        <NumberBox label={t("requests.longest")} value={values.reqMaxDurationPerRequest} onChange={(v) => patch({ reqMaxDurationPerRequest: v })} />
        <Words>{t("requests.inARow", { unit, amount: Number(values.reqMaxDurationPerRequest) || 0 })}</Words>
      </Row>
    ),
    gap: (
      <Row label={t("requests.gap")} wide onRemove={off("gap")}>
        <Words>{t("atLeast")}</Words>
        <NumberBox label={t("requests.gap")} value={values.reqMinGapBetweenRequests} onChange={(v) => patch({ reqMinGapBetweenRequests: v })} />
        <Words>{t("requests.fromLast", { amount: Number(values.reqMinGapBetweenRequests) || 0 })}</Words>
      </Row>
    ),
    note: (
      <Row
        label={t("requests.note")}
        wide
        hint={always ? undefined : t("requests.noteHint", { unit, amount: Number(values.reqCertificateRequiredFromDuration) || 0 })}
        onRemove={off("note")}
      >
        <Choice
          label={t("requests.note")}
          value={values.reqCertificateRequirementType}
          onChange={(type) => patch({ reqCertificateRequirementType: type, reqCertificateRequiredFromDuration: type === TimeOffCertificateRequirementType.Always ? "" : "3" })}
          options={[
            { value: TimeOffCertificateRequirementType.Always, label: t("requests.noteAlways") },
            { value: TimeOffCertificateRequirementType.FromDuration, label: t("requests.noteLonger") },
          ]}
        />
        {always ? null : (
          <>
            <Words>{t("requests.noteFrom", { unit })}</Words>
            <NumberBox label={t("requests.noteFrom", { unit })} value={values.reqCertificateRequiredFromDuration} onChange={(v) => patch({ reqCertificateRequiredFromDuration: v })} />
          </>
        )}
      </Row>
    ),
  };
  const offered: { id: PolicyRuleId; label: string }[] = [
    { id: "advance", label: t("requests.advance") },
    { id: "past", label: t("requests.past") },
    { id: "shortest", label: t("requests.shortest") },
    { id: "longest", label: t("requests.longest") },
    { id: "gap", label: t("requests.gap") },
    { id: "note", label: t("requests.note") },
  ];

  return (
    <div className="flex flex-col gap-5">
      <PictureCards
        label={t("requests.question")}
        value={values.reqMinRequestUnit}
        onChange={(reqMinRequestUnit) => patch({ reqMinRequestUnit })}
        options={[
          { value: TimeOffRequestUnit.FullDay, title: t("requests.whole"), text: t("requests.wholeText"), caption: t("requests.wholeCaption"), picture: <DayPicture /> },
          { value: TimeOffRequestUnit.HalfDay, title: t("requests.half"), text: t("requests.halfText"), caption: t("requests.halfCaption"), picture: <DayPicture part="half" /> },
          ...(unit === TimeOffPolicyUnit.Hours
            ? [{ value: TimeOffRequestUnit.Hours, title: t("requests.hours"), text: t("requests.hoursText"), caption: t("requests.hoursCaption"), picture: <DayPicture part="hours" /> }]
            : []),
        ]}
      />
      <Rules
        none={t("requests.noRules")}
        offered={offered}
        added={rules}
        onAdd={onAddRule}
        first={
          <Row
            label={t("requests.broken")}
            wide
            hint={values.reqRuleBreaks === TimeOffRuleBreaks.Stop ? t("requests.brokenStopHint") : t("requests.brokenAskHint")}
          >
            <Choice
              label={t("requests.broken")}
              value={values.reqRuleBreaks}
              onChange={(reqRuleBreaks) => patch({ reqRuleBreaks })}
              options={[
                { value: TimeOffRuleBreaks.AskAnyway, label: t("requests.brokenAsk") },
                { value: TimeOffRuleBreaks.Stop, label: t("requests.brokenStop") },
              ]}
            />
          </Row>
        }
      >
        {offered.filter((one) => rules.includes(one.id)).map((one) => <div key={one.id}>{row[one.id]}</div>)}
      </Rules>
    </div>
  );
};

type OwnChanges = "NO" | "WAITING" | "APPROVED" | "STARTED";
export const ownChangesOf = (v: PolicyWizardValues): OwnChanges =>
  !v.editEmployeeCanEditOwn ? "NO" : !v.editAllowEditApproved ? "WAITING" : v.editAllowEditDuringActiveLeave ? "STARTED" : "APPROVED";

export const ChangesStep: FC<StepProps> = ({ values, patch }) => {
  const t = useT();
  const own = ownChangesOf(values);
  const approved = own === "APPROVED" || own === "STARTED";
  return (
    <div className="flex flex-col gap-5">
      <p className="-mb-3 text-label text-primary">{t("changes.own")}</p>
      <PictureCards
        label={t("changes.own")}
        value={own}
        onChange={(next) =>
          patch({
            editEmployeeCanEditOwn: next !== "NO",
            editAllowEditApproved: next === "APPROVED" || next === "STARTED",
            editAllowEditDuringActiveLeave: next === "STARTED",
          })}
        options={[
          { value: "NO", title: t("changes.no"), caption: t("changes.noCaption"), picture: <IconTile icon={Cancel01Icon} /> },
          { value: "WAITING", title: t("changes.waiting"), caption: t("changes.waitingCaption"), picture: <IconTile icon={HourglassIcon} /> },
          { value: "APPROVED", title: t("changes.approved"), caption: t("changes.approvedCaption"), picture: <IconTile icon={CheckmarkCircle02Icon} /> },
          { value: "STARTED", title: t("changes.started"), caption: t("changes.startedCaption"), picture: <IconTile icon={Beach02Icon} /> },
        ]}
      />
      <div className="grid gap-5 sm:grid-cols-2">
        {approved ? (
          <Stacked label={t("changes.again")}>
            <YesNo label={t("changes.again")} value={values.editRequiresReapproval} onChange={(v) => patch({ editRequiresReapproval: v })} />
          </Stacked>
        ) : null}
        {own === "NO" ? null : (
          <Stacked label={t("changes.cancel")}>
            <Choice
              label={t("changes.cancel")}
              value={values.editCancelNeedsApproval ? "asks" : "atOnce"}
              onChange={(v) => patch({ editCancelNeedsApproval: v === "asks" })}
              options={[
                { value: "asks", label: t("changes.cancelAsks") },
                { value: "atOnce", label: t("changes.cancelAtOnce") },
              ]}
            />
          </Stacked>
        )}
        <Stacked label={t("changes.managers")}>
          <YesNo label={t("changes.managers")} value={values.editManagerCanEditTeam} onChange={(v) => patch({ editManagerCanEditTeam: v })} />
        </Stacked>
      </div>
      <p className="text-hint text-tertiary">{t("changes.admins")}</p>
    </div>
  );
};

const Stacked: FC<{ label: string; children: ReactNode }> = ({ label, children }) => (
  <div className="flex flex-col items-start gap-2">
    <span className="text-label text-primary">{label}</span>
    {children}
  </div>
);

export const TimeAtWorkStep: FC<RuleProps & { probation?: ReactNode }> = ({ values, patch, onAddRule, onRemoveRule, probation }) => {
  const t = useT();
  const { unit, unlimitedQuota: noLimit } = values;
  const fromProbation = values.eligReference === TimeOffEligibilityReference.ProbationEnd;
  const once = values.renewalType === TimeOffPolicyRenewalType.Manual;
  const setTier = (index: number, change: Partial<PolicyWizardValues["tenureRules"][number]>) =>
    patch({ tenureRules: values.tenureRules.map((one, i) => (i === index ? { ...one, ...change } : one)) });

  return (
    <div className="flex flex-col gap-5">
      <PictureCards
        label={t("timeAtWork.question")}
        value={values.eligEnabled ? "wait" : "now"}
        onChange={(v) => patch({ eligEnabled: v === "wait", ...(v === "wait" && values.eligDelayValue === "" ? { eligDelayValue: "3" } : {}) })}
        options={[
          { value: "now", title: t("timeAtWork.now"), text: t("timeAtWork.nowText"), caption: t("timeAtWork.nowCaption"), picture: <IconTile icon={Rocket01Icon} /> },
          { value: "wait", title: t("timeAtWork.wait"), text: t("timeAtWork.waitText"), caption: t("timeAtWork.waitCaption"), picture: <IconTile icon={HourglassIcon} /> },
        ]}
      />
      {values.eligEnabled ? (
        <Group title={t("timeAtWork.theWait")} first>
          <Row label={t("timeAtWork.howLong")} wide>
            <NumberBox label={t("timeAtWork.howLong")} value={values.eligDelayValue} onChange={(eligDelayValue) => patch({ eligDelayValue })} />
            <Choice
              label={t("timeAtWork.howLongUnit")}
              value={values.eligDelayUnit}
              onChange={(eligDelayUnit) => patch({ eligDelayUnit })}
              options={[
                { value: TimeOffEligibilityDelayUnit.Days, label: t("days.inDays") },
                { value: TimeOffEligibilityDelayUnit.Months, label: t("timeAtWork.inMonths") },
                ...(values.eligDelayUnit === TimeOffEligibilityDelayUnit.Years
                  ? [{ value: TimeOffEligibilityDelayUnit.Years, label: t("timeAtWork.inYears") }]
                  : []),
              ]}
            />
          </Row>
          <Row label={t("timeAtWork.countingFrom")} wide hint={fromProbation ? probation : undefined}>
            <Choice
              label={t("timeAtWork.countingFrom")}
              value={values.eligReference}
              onChange={(eligReference) => patch({ eligReference })}
              options={[
                { value: TimeOffEligibilityReference.HireDate, label: t("timeAtWork.startDate") },
                { value: TimeOffEligibilityReference.ProbationEnd, label: t("timeAtWork.probationEnd") },
              ]}
            />
          </Row>
          {comesBitByBit(values) ? (
            <Row
              label={t("timeAtWork.addUp", { unit })}
              wide
              hint={values.accrueDuringWaiting ? t("timeAtWork.addUpYes", { unit }) : t("timeAtWork.addUpNo", { unit })}
            >
              <YesNo label={t("timeAtWork.addUp", { unit })} value={values.accrueDuringWaiting} onChange={(v) => patch({ accrueDuringWaiting: v })} />
            </Row>
          ) : null}
        </Group>
      ) : null}
      {/* Added bit by bit, somebody who joins half-way gets a share by itself. */}
      {!noLimit && !once && !comesBitByBit(values) ? (
        <Group title={t("timeAtWork.joining")} first={!values.eligEnabled}>
          <Row label={t("timeAtWork.joiningGet")} wide>
            <Choice
              label={t("timeAtWork.joiningGet")}
              value={values.firstPeriodGrant}
              onChange={(firstPeriodGrant) => patch({ firstPeriodGrant })}
              options={[
                { value: "WHOLE_PERIOD", label: t("timeAtWork.all", { unit }) },
                { value: "PRORATED", label: t("timeAtWork.share") },
                { value: "NEXT_PERIOD", label: t("timeAtWork.nothing") },
              ]}
            />
          </Row>
        </Group>
      ) : null}
      {noLimit ? null : (
        <Rules none={t("timeAtWork.noRules", { unit })} offered={[{ id: "longService", label: t("timeAtWork.longService") }]} added={values.rules} onAdd={onAddRule}>
          {values.rules.includes("longService") ? (
            <>
              <Row label={t("timeAtWork.more", { unit })} wide onRemove={() => onRemoveRule("longService")}>
                <Choice
                  label={t("timeAtWork.more", { unit })}
                  value={values.longServiceMode}
                  onChange={(longServiceMode) =>
                    patch({
                      longServiceMode,
                      ...(longServiceMode === "YEARS" && values.tenureRules.length === 0
                        ? { tenureRules: [{ yearsOfService: "5", bonusDays: "1" }] }
                        : {}),
                      ...(longServiceMode === "STEPS" && values.longServiceEveryYears === ""
                        ? { longServiceEveryYears: "1", longServiceDays: "1", longServiceMaxDays: "5" }
                        : {}),
                    })}
                  options={[
                    { value: "STEPS", label: t("timeAtWork.stepByStep") },
                    { value: "YEARS", label: t("timeAtWork.atYears") },
                  ]}
                />
              </Row>
              {values.longServiceMode === "STEPS" ? (
                <Row label={t("timeAtWork.every")} wide>
                  <NumberBox label={t("timeAtWork.everyYears")} value={values.longServiceEveryYears} onChange={(v) => patch({ longServiceEveryYears: v })} />
                  <Words>{t("years", { amount: Number(values.longServiceEveryYears) || 0 })}</Words>
                  <NumberBox label={t("timeAtWork.moreEach", { unit })} sign="+" value={values.longServiceDays} onChange={(v) => patch({ longServiceDays: v })} />
                  <Words>{t("units", { unit, amount: Number(values.longServiceDays) || 0 })}</Words>
                  <Words>{t("timeAtWork.upTo")}</Words>
                  <NumberBox label={t("timeAtWork.moreMost", { unit })} value={values.longServiceMaxDays} onChange={(v) => patch({ longServiceMaxDays: v })} />
                  <Words>{t("timeAtWork.moreInTotal", { unit, amount: Number(values.longServiceMaxDays) || 0 })}</Words>
                </Row>
              ) : (
                <>
                  {values.tenureRules.map((tier, index) => (
                    <Row
                      key={index}
                      label={t("timeAtWork.afterYears")}
                      wide
                      onRemove={values.tenureRules.length > 1
                        ? () => patch({ tenureRules: values.tenureRules.filter((_, i) => i !== index) })
                        : undefined}
                    >
                      <NumberBox label={t("timeAtWork.everyYears")} value={tier.yearsOfService} onChange={(yearsOfService) => setTier(index, { yearsOfService })} />
                      <Words>{t("years", { amount: Number(tier.yearsOfService) || 0 })}</Words>
                      <NumberBox label={t("timeAtWork.moreEach", { unit })} sign="+" value={tier.bonusDays} onChange={(bonusDays) => setTier(index, { bonusDays })} />
                      <Words>{t("units", { unit, amount: Number(tier.bonusDays) || 0 })}</Words>
                    </Row>
                  ))}
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    className="gap-2 self-start text-accent-text"
                    onClick={() => patch({ tenureRules: [...values.tenureRules, { yearsOfService: "", bonusDays: "" }] })}
                  >
                    <Icon icon={PlusSignIcon} size="sm" />
                    {t("timeAtWork.addYear")}
                  </Button>
                </>
              )}
            </>
          ) : null}
        </Rules>
      )}
    </div>
  );
};
