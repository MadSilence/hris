"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ArrowDown01Icon, Cancel01Icon, PlusSignIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { FieldError } from "@/components/desact/field-error";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { Switch } from "@/components/desact/switch";
import { FormError } from "@/components/feedback/FormError";
import { ConfirmCancelModal, useConfirmDiscard } from "@/components/ui/ConfirmCancelModal";
import { CharCount } from "@/components/ui/CharCount";
import { ScrollFade } from "@/components/ui/ScrollFade";
import { TimePicker } from "@/components/ui/TimePicker";
import { PersonAvatar } from "@/components/modules/automations/shared";
import { tokensAsWords, usePlaceholderLabel } from "@/components/modules/automations/settings/tokens";
import { MessageField } from "@/components/modules/textfields";
import { useCompanyData } from "@/components/providers/CompanyDataProvider/CompanyDataProvider";
import { twelveHourClock, useDateStyle, useDisplayLanguage } from "@/lib/date";
import type { LinkPage, LinkPagePerson, LinkPageRole, ProcessLinkPage, TemplateLinkPage } from "@/models/lifecycle";
import { changedFields } from "@/lib/changedFields";
import { cn } from "@/lib/cn";
import {
  addRow, anyProblem, chipOf, draftOfProcess, draftOfTemplate, MESSAGE_MAX, namedPeople, pageOf, problemsOf, sameLinkPageDraft, withDay, withMeet,
  type LinkPageDraft, type PersonLook, type WhoChip,
} from "./linkPageDraft";
import { CompanySquare, WhoPicker } from "./WhoPicker";

const SIGNERS: LinkPageRole[] = ["LINE_MANAGER", "MENTOR", "TEAM_LEAD", "ONBOARDING_MANAGER"];
const MEETABLE: LinkPageRole[] = ["LINE_MANAGER", "MENTOR", "TEAM_LEAD", "ONBOARDING_MANAGER", "TEAMMATES"];

type Props = {
  /** What the window opens on: a template speaks in roles and fields, a process in the people and words of one joiner. */
  of: { kind: "template"; value: TemplateLinkPage } | { kind: "process"; value: ProcessLinkPage; firstName: string };
  /** Resolves to the refusal to show, or null once it is kept. */
  onDone: (page: LinkPage, people: LinkPagePerson[]) => Promise<string | null>;
  onClose: () => void;
};

/** What a new person's link page shows beside their tasks: a welcome message, the first-day plan, who they'll meet. */
export function LinkPageWindow({ of, onDone, onClose }: Props) {
  const t = useTranslations("lifecycle.linkPage");
  const tCommon = useTranslations("common");
  const label = usePlaceholderLabel();
  const { company } = useCompanyData();
  const companyName = company?.name ?? "";
  const twelve = twelveHourClock({ language: useDisplayLanguage(), dateStyle: useDateStyle() });
  const template = of.kind === "template";

  const [first] = React.useState<LinkPageDraft>(() => (of.kind === "template" ? draftOfTemplate(of.value) : draftOfProcess(of.value)));
  const [draft, setDraft] = React.useState(first);
  const [looks, setLooks] = React.useState<Record<string, PersonLook>>(() =>
    Object.fromEntries((of.value.people ?? []).map((p) => [p.id, { name: p.name, avatarUrl: p.avatarUrl }])),
  );
  const [tried, setTried] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [refusal, setRefusal] = React.useState<string | null>(null);
  const [picking, setPicking] = React.useState<"signer" | "people" | null>(null);
  const countId = React.useId();
  const signedById = React.useId();

  const change = (next: Partial<LinkPageDraft>) => setDraft((d) => ({ ...d, ...next }));
  const know = (id: string | null | undefined, look?: PersonLook) => {
    if (id && look) setLooks((all) => ({ ...all, [id]: look }));
  };

  const length = tokensAsWords(draft.text, label).length;
  const problems = problemsOf(draft, length);
  const shown = tried ? problems : null;

  const done = async (): Promise<boolean> => {
    setTried(true);
    if (anyProblem(problems)) return false;
    setBusy(true);
    setRefusal(null);
    const page = pageOf(draft, first, of.value.page);
    const refused = await onDone(page, namedPeople(page, looks));
    setBusy(false);
    setRefusal(refused);
    if (refused) return false;
    onClose();
    return true;
  };

  const discard = useConfirmDiscard({
    dirty: !sameLinkPageDraft(draft, first),
    changes: changedFields(first, draft).length,
    busy,
    onClose,
    onSave: done,
  });

  const signer = ((): React.ReactNode => {
    if (draft.signedBy.role === "COMPANY" || (!template && draft.signedBy === first.signedBy && !draft.signer)) {
      return <><CompanySquare name={companyName} /><span className="truncate">{t("everyoneAt", { company: companyName })}</span></>;
    }
    const person = draft.signer ?? (draft.signedBy.userId ? looks[draft.signedBy.userId] : null);
    if (person) return <><PersonAvatar name={person.name} avatarUrl={person.avatarUrl} size={20} /><span className="truncate">{person.name}</span></>;
    return <span className="truncate">{draft.signedBy.role === "PERSON" ? t("someone") : t(`role.${draft.signedBy.role}`)}</span>;
  })();

  const taken = draft.chips.flatMap((c) => (c.shown ? [c.shown.id] : c.who.userId ? [c.who.userId] : []));
  const freeRoles = MEETABLE.filter((role) => !draft.chips.some((c) => c.who.role === role));

  return (
    <>
      <Dialog open onOpenChange={(next) => !next && discard.requestClose()}>
        <DialogContent frame="simple" className="flex flex-col overflow-hidden p-0 sm:max-w-[720px]">
          <DialogHeader className="gap-1 px-8 pb-5 pr-16 pt-8">
            <DialogTitle>{t("title")}</DialogTitle>
            <DialogDescription>{of.kind === "template" ? t("subtitle") : t("subtitleNamed", { name: of.firstName })}</DialogDescription>
          </DialogHeader>

          <ScrollFade className="min-h-0 flex-1 px-8">
            <Section title={t("welcome.title")} hint={t("welcome.hint")} on={draft.welcomeOn} onSwitch={(welcomeOn) => change({ welcomeOn })}>
              <MessageField
                aria-label={t("welcome.title")}
                aria-describedby={countId}
                readers={template ? "template" : "one"}
                value={draft.text}
                onChange={(text) => change({ text })}
                maxLength={MESSAGE_MAX}
                placeholder={t("welcome.placeholder")}
                error={shown?.message ? t(`welcome.${shown.message}`, { max: MESSAGE_MAX }) : null}
                aside={<CharCount id={countId} count={length} max={MESSAGE_MAX} />}
              />
              <div className="mt-2.5 flex items-center gap-3">
                <span id={signedById} className="text-label text-secondary">{t("welcome.signedBy")}</span>
                {picking === "signer" ? (
                  <WhoPicker
                    aria-label={t("welcome.signedBy")}
                    roles={SIGNERS}
                    companyName={companyName}
                    selected={draft.signedBy}
                    onPick={(who, look) => {
                      know(who.userId, look);
                      change({ signedBy: who, signer: null });
                    }}
                    onClose={() => setPicking(null)}
                  />
                ) : (
                  <button
                    type="button"
                    aria-labelledby={`${signedById} ${signedById}-value`}
                    aria-haspopup="listbox"
                    onClick={() => setPicking("signer")}
                    className="flex h-9 w-60 max-w-full items-center gap-2 rounded-control border border-strong bg-card pl-3 pr-2.5 text-body text-primary outline-none hover:bg-subtle focus-visible:border-accent focus-visible:shadow-focus"
                  >
                    <span id={`${signedById}-value`} className="flex min-w-0 flex-1 items-center gap-2 text-left">{signer}</span>
                    <Icon icon={ArrowDown01Icon} size="sm" />
                  </button>
                )}
              </div>
            </Section>

            <Section title={t("day.title")} hint={t("day.hint")} on={draft.dayOn} onSwitch={(on) => setDraft((d) => withDay(d, on))} line>
              <div className="flex flex-col gap-2">
                {draft.rows.map((row) => {
                  const problem = shown?.rows[row.key];
                  const set = (patch: Partial<typeof row>) => change({ rows: draft.rows.map((r) => (r.key === row.key ? { ...r, ...patch } : r)) });
                  return (
                    <div key={row.key} className="flex flex-col gap-1.5">
                      <div className="flex flex-wrap items-center gap-2 sm:flex-nowrap">
                        <TimePicker
                          ariaLabel={t("day.time")}
                          value={row.time}
                          onChange={(time) => set({ time })}
                          className={cn("flex-none", twelve ? "w-[136px]" : "w-[84px]", problem === "time" && "border-danger")}
                        />
                        <Input
                          aria-label={t("day.what")}
                          aria-invalid={problem === "what" || undefined}
                          placeholder={t("day.what")}
                          value={row.what}
                          maxLength={200}
                          onChange={(e) => set({ what: e.target.value })}
                          className="min-w-0 flex-[279]"
                        />
                        <Input
                          aria-label={t("day.where")}
                          placeholder={t("day.where")}
                          value={row.where}
                          maxLength={200}
                          onChange={(e) => set({ where: e.target.value })}
                          className="min-w-0 flex-[237]"
                        />
                        <Button type="button" variant="ghost" size="icon-sm" aria-label={t("day.remove")}
                          onClick={() => change({ rows: draft.rows.filter((r) => r.key !== row.key) })}>
                          <Icon icon={Cancel01Icon} size="sm" />
                        </Button>
                      </div>
                      {problem && <FieldError className={cn("mt-0", problem === "what" && (twelve ? "sm:pl-36" : "sm:pl-23"))}>{t(`day.problem.${problem}`)}</FieldError>}
                    </div>
                  );
                })}
                <AddLink onClick={() => change({ rows: addRow(draft.rows) })}>{t("day.add")}</AddLink>
                {shown?.plan && <FieldError className="mt-0">{t("day.empty")}</FieldError>}
              </div>
            </Section>

            <Section title={t("meet.title")} hint={t("meet.hint")} on={draft.meetOn} onSwitch={(on) => setDraft((d) => withMeet(d, on))} line>
              <div className="flex flex-wrap items-center gap-2">
                {draft.chips.map((chip) => (
                  <Chip key={chip.key} chip={chip} look={chip.who.userId ? looks[chip.who.userId] : undefined}
                    onRemove={() => change({ chips: draft.chips.filter((c) => c.key !== chip.key) })} />
                ))}
                {picking === "people" ? (
                  <div className="w-full">
                    <WhoPicker
                      aria-label={t("meet.add")}
                      roles={freeRoles}
                      without={taken}
                      onPick={(who, look) => {
                        know(who.userId, look);
                        change({ chips: [...draft.chips, chipOf(who)] });
                      }}
                      onClose={() => setPicking(null)}
                    />
                  </div>
                ) : (
                  <AddLink onClick={() => setPicking("people")}>{t("meet.add")}</AddLink>
                )}
              </div>
              {shown?.people && <FieldError>{t("meet.empty")}</FieldError>}
            </Section>
          </ScrollFade>

          <div className="flex flex-col gap-3 px-8 pb-8 pt-4">
            <FormError message={refusal} />
            <Button type="button" className="self-end" loading={busy} onClick={() => void done()}>{tCommon("actions.done")}</Button>
          </div>
        </DialogContent>
      </Dialog>
      <ConfirmCancelModal {...discard.confirmProps} />
    </>
  );
}

const Section: React.FC<{
  title: string;
  hint: string;
  on: boolean;
  onSwitch: (on: boolean) => void;
  /** A hairline above it. */
  line?: boolean;
  children: React.ReactNode;
}> = ({ title, hint, on, onSwitch, line, children }) => {
  const id = React.useId();
  return (
    <section aria-labelledby={id} className={cn("py-5", line && "border-t border-divider")}>
      <div className="flex items-center gap-4">
        <div className="flex min-w-0 flex-1 flex-col">
          <h3 id={id} className="text-card-title font-semibold text-primary">{title}</h3>
          <p id={`${id}-hint`} className="text-label font-normal text-tertiary">{hint}</p>
        </div>
        <Switch checked={on} onCheckedChange={onSwitch} aria-labelledby={id} aria-describedby={`${id}-hint`} />
      </div>
      {on && <div className="mt-3.5">{children}</div>}
    </section>
  );
};

const AddLink: React.FC<{ onClick: () => void; children: React.ReactNode }> = ({ onClick, children }) => (
  <button type="button" onClick={onClick}
    className="flex h-7 w-fit items-center gap-1.5 rounded-control px-1.5 text-label text-accent-text outline-none hover:bg-accent-subtle focus-visible:shadow-focus">
    <Icon icon={PlusSignIcon} size="sm" />
    {children}
  </button>
);

/** A role in a template; in a process the person standing in it, with what they are to the joiner. */
const Chip: React.FC<{ chip: WhoChip; look?: PersonLook; onRemove: () => void }> = ({ chip, look, onRemove }) => {
  const t = useTranslations("lifecycle.linkPage");
  const person = chip.shown ?? look ?? null;
  const name = person?.name ?? (chip.who.role === "PERSON" ? t("someone") : t(`role.${chip.who.role}`));
  const caption = !chip.shown ? null : chip.shown.role === "PERSON" ? chip.shown.jobTitle : t(`caption.${chip.shown.role}`);
  return (
    <span className="inline-flex h-7 max-w-full items-center gap-1.5 rounded-pill bg-mist pl-2.5 pr-2 text-label font-normal text-primary">
      {person && <PersonAvatar name={person.name} avatarUrl={person.avatarUrl} size={20} />}
      <span className="truncate">{name}</span>
      {caption && <span className="truncate text-tertiary">{caption}</span>}
      <button type="button" aria-label={t("meet.remove", { name })} onClick={onRemove}
        className="grid size-4 flex-none place-items-center rounded-pill text-tertiary outline-none hover:text-primary focus-visible:shadow-focus">
        <Icon icon={Cancel01Icon} size="sm" className="size-3.5" />
      </button>
    </span>
  );
};
