"use client";

import { useMemo, useState, type FC } from "react";
import { useTranslations } from "next-intl";
import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { AudienceBuilder } from "@/components/audience/AudienceBuilder";
import { FilterPopover } from "@/components/audience/FilterPopover";
import { useSegmentResolve } from "@/components/audience/hooks/useSegmentResolve";
import { Button } from "@/components/desact/button";
import { Checkbox } from "@/components/desact/checkbox";
import { Dialog, DialogCancel, DialogContent, DialogTitle } from "@/components/desact/dialog";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { NodRing } from "@/components/desact/nod";
import { NoResults } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { FormError } from "@/components/feedback/FormError";
import { useUserFields } from "@/components/modules/organization/hooks/useUserFields/useUserFields";
import { useDebouncedValue } from "@/components/modules/organization/modules/profile/hooks/useDebouncedValue";
import { PersonFace } from "@/components/modules/settings/shared/PersonLine";
import { SettingsField } from "@/components/modules/settings/shared/SettingsSheet";
import { ConfirmCancelModal } from "@/components/ui/ConfirmCancelModal";
import type { FilterDTO } from "@/models/user/fields";
import { emptySegment, hasConditions, type Segment } from "@/models/segment/Segment";
import { displayName } from "@/models/user/personName";
import { changedFields } from "@/lib/changedFields";
import { Choice, StepBar } from "../../wizard/parts";
import { newHow, problemOf, withFilters, type RuleDraft } from "./approvalDraft";
import { HowFields } from "./HowFields";
import { usePeopleById, useApprovalWords } from "./useApprovalWords";

type Step = "who" | "how";
const STEPS: readonly Step[] = ["who", "how"];

const fresh = (): RuleDraft => ({
  key: crypto.randomUUID(), id: null, name: "", who: "MATCH", people: [], conditions: emptySegment(), how: newHow(),
});

/** One rule for some people: who it is for, then how they approve. It goes to the tab; Save there keeps it. */
export const ApprovalRuleDialog: FC<{ rule: RuleDraft | null; onSave: (rule: RuleDraft) => void; onClose: () => void }> = ({
  rule,
  onSave,
  onClose,
}) => {
  const t = useTranslations("timeOff.approval");
  const tCommon = useTranslations("common");
  const [opened] = useState<RuleDraft>(() => rule ?? fresh());
  const [draft, setDraft] = useState(opened);
  const [step, setStep] = useState<Step>("who");
  const [unfinished, setUnfinished] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);
  const fields = useUserFields();
  const ids = useMemo(
    () => [...draft.people, ...draft.how.approvers.flatMap((one) => (one.userId ? [one.userId] : []))],
    [draft.people, draft.how.approvers],
  );
  const people = usePeopleById(ids);
  const { list, personName } = useApprovalWords(people);
  // Picked people name their rule themselves until somebody types another name.
  const suggested = draft.who === "PICK" && draft.people.length > 0
    ? draft.people.length > 3 ? t("rule.peopleCount", { count: draft.people.length }) : list(draft.people.map(personName))
    : "";

  const patch = (change: Partial<RuleDraft>) => {
    setDraft((now) => ({ ...now, ...change }));
    setError(null);
  };
  const whoProblem = () => {
    if (!draft.name.trim() && !suggested) return t("problems.name");
    if (draft.who === "PICK") return draft.people.length > 0 ? null : t("problems.pick");
    if (unfinished) return t("problems.unfinished");
    return hasConditions(draft.conditions) ? null : t("problems.conditions");
  };
  const go = (next: Step) => {
    const problem = next === "how" ? whoProblem() : null;
    setError(problem);
    if (!problem) setStep(next);
  };
  const save = () => {
    const who = whoProblem();
    if (who) {
      setStep("who");
      setError(who);
      return;
    }
    const how = problemOf(draft.how);
    if (how) {
      setError(t(`problems.${how}`));
      return;
    }
    onSave({ ...draft, name: draft.name.trim() || suggested });
  };
  const close = () => (draft === opened ? onClose() : setLeaving(true));

  return (
    <>
      <Dialog open onOpenChange={(open) => { if (!open) close(); }}>
        <DialogContent
          frame="simple"
          hideClose
          aria-describedby={undefined}
          className="flex flex-col overflow-hidden p-0 sm:max-w-[720px]"
          onInteractOutside={(event) => event.preventDefault()}
        >
          <div className="shrink-0 px-7 pt-6">
            <StepBar
              steps={STEPS.map((id) => ({ id, label: t(`rule.steps.${id}`) }))}
              current={step}
              done={step === "how" ? ["who"] : []}
              onPick={go}
            />
            <DialogTitle className="mt-7 text-window-question">{t(`rule.questions.${step}`)}</DialogTitle>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-7 py-4">
            {step === "who" ? (
              <div className="flex flex-col gap-5">
                <SettingsField label={t("rule.name")} htmlFor="approval-rule-name">
                  <Input
                    id="approval-rule-name"
                    value={draft.name}
                    maxLength={200}
                    placeholder={suggested || t("rule.namePlaceholder")}
                    onChange={(event) => patch({ name: event.target.value })}
                  />
                </SettingsField>
                <div className="flex flex-col items-start gap-2">
                  <span className="text-label text-primary">{t("rule.people")}</span>
                  <Choice
                    label={t("rule.people")}
                    value={draft.who}
                    onChange={(who) => patch({ who })}
                    options={[
                      { value: "MATCH", label: t("rule.match") },
                      { value: "PICK", label: t("rule.pick") },
                    ]}
                  />
                </div>
                {draft.who === "MATCH" ? (
                  <>
                    <AudienceBuilder
                      fields={fields.data}
                      isLoadingFields={fields.isLoading}
                      value={draft.conditions.filters}
                      onChange={(filters) => patch({ conditions: withFilters(draft.conditions, filters) })}
                      onUnfinishedChange={setUnfinished}
                      mayBeEmpty
                    />
                    {hasConditions(draft.conditions) ? <Reached segment={draft.conditions} /> : null}
                  </>
                ) : (
                  <PeopleChecklist picked={draft.people} onChange={(next) => patch({ people: next })} />
                )}
              </div>
            ) : (
              <HowFields value={draft.how} onChange={(how) => patch({ how })} people={people} />
            )}
          </div>
          <div className="shrink-0 px-7 pt-4 pb-6">
            {error ? <FormError className="mb-3" message={error} /> : null}
            <div className="flex items-center justify-between gap-2">
              {step === "how" ? (
                <Button type="button" variant="ghost" onClick={() => go("who")}>
                  <Icon icon={ArrowLeft01Icon} size="sm" />
                  {tCommon("actions.back")}
                </Button>
              ) : <span />}
              <div className="flex gap-2">
                <DialogCancel onClick={close} variant="secondary">{tCommon("actions.cancel")}</DialogCancel>
                {step === "who" ? (
                  <Button type="button" onClick={() => go("how")}>
                    {tCommon("actions.next")}
                    <Icon icon={ArrowRight01Icon} size="sm" />
                  </Button>
                ) : (
                  <Button type="button" onClick={save}>{t("rule.save")}</Button>
                )}
              </div>
            </div>
          </div>
        </DialogContent>
      </Dialog>
      <ConfirmCancelModal
        isOpen={leaving}
        onSaveAction={save}
        onCancelAction={() => setLeaving(false)}
        onConfirmAction={onClose}
        changes={changedFields(opened, draft).length}
      />
    </>
  );
};

/** How many people the conditions reach, and who they are. */
const Reached: FC<{ segment: Segment }> = ({ segment }) => {
  const t = useTranslations("timeOff.approval.rule");
  const [open, setOpen] = useState(false);
  const { items, total, isLoading, error, hasNextPage, fetchNextPage, isFetchingNextPage } = useSegmentResolve(segment);
  if (error) return <ErrorState error={error} compact />;
  if (isLoading) return <NodRing size="sm" />;
  return (
    <div>
      <p className="flex items-center gap-2 text-body text-primary">
        {t("peopleCount", { count: total })}
        {total > 0 ? (
          <Button type="button" variant="link" size="sm" className="px-0 text-accent-text" onClick={() => setOpen((now) => !now)}>
            {open ? t("hide") : t("seeWho")}
          </Button>
        ) : null}
      </p>
      {open ? (
        <ul className="mt-2 max-h-52 overflow-y-auto">
          {items.map((person) => (
            <li key={person.id} className="flex h-10 items-center gap-3 text-body text-primary">
              <PersonFace person={person} />
              <span className="truncate">{displayName(person) || person.email}</span>
            </li>
          ))}
          {hasNextPage ? (
            <li>
              <Button type="button" variant="ghost" size="sm" loading={isFetchingNextPage} onClick={() => void fetchNextPage()}>{t("more")}</Button>
            </li>
          ) : null}
        </ul>
      ) : null}
    </div>
  );
};

const PeopleChecklist: FC<{ picked: string[]; onChange: (picked: string[]) => void }> = ({ picked, onChange }) => {
  const t = useTranslations("timeOff.approval");
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<FilterDTO[]>([]);
  const settled = useDebouncedValue(query, 250);
  const fields = useUserFields();
  const segment = useMemo(() => withFilters(emptySegment(), filters), [filters]);
  const { items, isLoading, error, refetch, hasNextPage, fetchNextPage, isFetchingNextPage } = useSegmentResolve(segment, true, settled);
  const toggle = (id: string) => onChange(picked.includes(id) ? picked.filter((one) => one !== id) : [...picked, id]);
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <Input className="min-w-48 flex-1" value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t("findPerson")} aria-label={t("findPerson")} />
        <FilterPopover fields={fields.data ?? []} isLoadingFields={fields.isLoading} value={filters} onChange={setFilters} />
      </div>
      {picked.length > 0 ? <p className="text-label text-secondary">{t("rule.picked", { count: picked.length })}</p> : null}
      <div className="h-64 overflow-y-auto">
        {error ? (
          <ErrorState error={error} compact onRetry={() => void refetch()} />
        ) : isLoading ? (
          <div className="flex h-full items-center justify-center"><NodRing size="md" /></div>
        ) : items.length === 0 ? (
          <NoResults variant="panel" />
        ) : (
          <ul>
            {items.map((person) => (
              <li key={person.id} className="border-b border-divider last:border-b-0">
                <label className="flex h-12 cursor-pointer items-center gap-3 text-body font-medium text-primary">
                  <Checkbox checked={picked.includes(person.id)} onCheckedChange={() => toggle(person.id)} />
                  <PersonFace person={person} className="size-7" />
                  <span className="min-w-0 truncate">{displayName(person) || person.email}</span>
                </label>
              </li>
            ))}
            {hasNextPage ? (
              <li className="flex justify-center py-2">
                <Button type="button" variant="ghost" size="sm" loading={isFetchingNextPage} onClick={() => void fetchNextPage()}>{t("rule.more")}</Button>
              </li>
            ) : null}
          </ul>
        )}
      </div>
    </div>
  );
};
