"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Alert02Icon, ArrowDown01Icon, ArrowLeft01Icon, Cancel01Icon, PlusSignIcon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";
import { Button } from "@/components/desact/button";
import { Input } from "@/components/desact/input";
import { Textarea } from "@/components/desact/textarea";
import { ChoiceMenu } from "@/components/desact/choice-menu";
import { Dialog, DialogContent, DialogTitle } from "@/components/desact/dialog";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/desact/popover";
import { SearchableSelect } from "@/components/ui/SearchableSelect";
import { cn } from "@/lib/cn";
import { UserPickerField } from "@/components/ui/UserPickerField/UserPickerField";
import { useDocumentTemplates } from "@/components/modules/settings/modules/documentTemplates/hooks";
import { assigneeKindText } from "@/components/modules/lifecycle/i18n";
import { displayName } from "@/models/user/personName";
import { ASSIGNEE_KINDS, type ProcessType, type TemplateAssigneeKind } from "@/models/lifecycle";
import { wouldCreateCycle, type DraftItem } from "./draft";
import { useSignableTemplates } from "./useSignableTemplates";
import { useUnreadyForms } from "./useUnreadyForms";
import { directionOf, draftReasonOf, dueText, onLinkPage, timingOf, type Direction } from "./editorModel";
import { TaskKindConfigFields } from "./TaskKindConfigFields";
import { TokenText } from "@/components/modules/automations/settings/tokens";
import { MessageField } from "@/components/modules/textfields";
import { TASK_KIND_ICON } from "./TaskKindIcon";

/** A field that reads as text until it is pointed at or typed in. */
const INLINE = "border-transparent bg-transparent px-2 shadow-none hover:border-divider focus-visible:border-field focus-visible:bg-card";

const DIRECTIONS: Direction[] = ["BEFORE", "AFTER", "ON", "BY"];

type Props = {
  item: DraftItem | null;
  /** Every task of the template — the ones "Waits for" may name. */
  items: DraftItem[];
  type: ProcessType;
  readOnly: boolean;
  onChangeAction: (patch: Partial<DraftItem>) => void;
  onDeleteAction: () => void;
  onCloseAction: () => void;
};

/**
 * One task, centred over the grid: its title and description edited in place, then When, Who does it, Waits for and
 * the type's own settings. Every edit applies as it is made and the template saves itself — there is no Save. It is
 * also the way to move a task without dragging: When is its phase, Who does it its row.
 */
export function TaskWindow({ item, items, type, readOnly, onChangeAction, onDeleteAction, onCloseAction }: Props) {
  return (
    <Dialog open={item !== null} onOpenChange={(v) => { if (!v) onCloseAction(); }}>
      <DialogContent aria-describedby={undefined} hideClose className="max-h-[calc(100vh-2rem)] gap-0 overflow-y-auto rounded-simple-dialog p-0 sm:max-w-[680px]">
        {item && (
          <TaskWindowBody item={item} items={items} type={type} readOnly={readOnly}
            onChangeAction={onChangeAction} onDeleteAction={onDeleteAction} onCloseAction={onCloseAction} />
        )}
      </DialogContent>
    </Dialog>
  );
}

function TaskWindowBody({ item, items, type, readOnly, onChangeAction, onDeleteAction, onCloseAction }: Props & { item: DraftItem }) {
  const t = useTranslations("lifecycle");
  const tCommon = useTranslations("common");
  const id = `task-${item.key}`;
  const direction = directionOf(item);
  const [daysText, setDaysText] = React.useState(String(Math.abs(item.offsetDays ?? 0) || 1));
  React.useEffect(() => setDaysText(String(Math.abs(item.offsetDays ?? 0) || 1)), [item.key, item.offsetDays]);
  const [describing, setDescribing] = React.useState(Boolean(item.description));
  const [waitPicking, setWaitPicking] = React.useState(false);
  const { data: documentTemplates } = useDocumentTemplates(false, item.kind === "SIGN");

  const signable = useSignableTemplates(item.kind === "SIGN");
  const unreadyForms = useUnreadyForms(item.kind === "QUESTIONNAIRE");
  const reason = draftReasonOf(item, signable, unreadyForms);
  const untitled = t("templateEditor.untitled");
  const days = Number.parseInt(daysText, 10) || 1;
  const others = items.filter((i) => i.key !== item.key);
  const waitsOn = others.filter((o) => item.waitsFor.includes(o.key));
  const canWaitOn = others.filter((o) => !item.waitsFor.includes(o.key) && !wouldCreateCycle(items, item.key, o.key));
  const assigneeKinds = ASSIGNEE_KINDS.filter((k) => k !== "MENTOR" || type === "ONBOARDING");
  const anchor = t("templateEditor.anchor", { type });

  return (
    <div className="flex flex-col gap-6 p-8">
      <div className="-mx-3 -mt-3 flex items-center gap-2">
        <Button type="button" variant="ghost" size="icon-sm" aria-label={tCommon("actions.back")} onClick={onCloseAction}>
          <Icon icon={ArrowLeft01Icon} size="sm" />
        </Button>
        <span className="inline-flex h-7 items-center gap-1.5 rounded-pill bg-mist px-2.5 text-label font-medium text-primary">
          <Icon icon={TASK_KIND_ICON[item.kind]} size="sm" />
          {t(`taskKind.${item.kind}`)}
        </span>
        {reason && (
          <span className="inline-flex h-6 items-center rounded-pill border border-dashed border-strong px-2 text-hint text-secondary">
            {t("templateEditor.draft")}
          </span>
        )}
        <span className="flex-1" />
        <Button type="button" variant="ghost" size="icon-sm" aria-label={tCommon("actions.close")} onClick={onCloseAction}>
          <Icon icon={Cancel01Icon} size="sm" />
        </Button>
      </div>

      <div className="-mx-2 flex flex-col gap-1">
        <DialogTitle asChild>
          <Textarea
            id={`${id}-title`}
            aria-label={t("shared.taskTitle")}
            rows={1}
            value={item.title}
            disabled={readOnly}
            placeholder={untitled}
            autoFocus={!item.title}
            // A title is one line: a pasted line break becomes a space, and Enter adds none.
            onChange={(e) => onChangeAction({ title: e.target.value.replace(/[\r\n]+/g, " ") })}
            onKeyDown={(e) => { if (e.key === "Enter") e.preventDefault(); }}
            className={cn(INLINE, "min-h-0 resize-none py-0 text-dialog-title text-primary [field-sizing:content]")}
          />
        </DialogTitle>
        {readOnly ? (
          item.description && <TokenText value={item.description} className="px-2 py-0.5 text-body text-secondary" />
        ) : describing || item.description ? (
          <MessageField
            readers="template"
            id={`${id}-description`}
            aria-label={t("templateEditor.description")}
            value={item.description}
            autoFocus={describing && !item.description}
            onChange={(description) => onChangeAction({ description })}
            className="min-h-0 border-transparent bg-transparent px-2 py-1 text-secondary hover:border-divider hover:bg-transparent focus:bg-card"
          />
        ) : (
          <button type="button" onClick={() => setDescribing(true)}
            className="flex w-fit items-center gap-1 rounded-control px-2 py-0.5 text-body text-tertiary hover:bg-subtle">
            <Icon icon={PlusSignIcon} size="sm" />
            {t("templateEditor.addDescription")}
          </button>
        )}
      </div>

      <div className="flex flex-col gap-4">
        <Row label={t("templateEditor.when")} htmlFor={`${id}-days`}>
          <div className="flex flex-wrap items-center gap-2 text-body text-primary">
            {(direction === "BEFORE" || direction === "AFTER") && (
              <>
                <Input
                  id={`${id}-days`}
                  aria-label={t("templateEditor.days")}
                  type="number"
                  min={1}
                  className="h-8 w-16"
                  value={daysText}
                  disabled={readOnly}
                  onChange={(e) => {
                    setDaysText(e.target.value);
                    const n = Number.parseInt(e.target.value, 10);
                    if (Number.isFinite(n) && n > 0) onChangeAction(timingOf(direction, n));
                  }}
                />
                <span>{t("templateEditor.dayWord", { count: days })}</span>
              </>
            )}
            <ChoiceMenu<Direction>
              label={t("templateEditor.when")}
              options={DIRECTIONS.map((d) => ({ value: d, label: t(`templateEditor.direction.${d}`) }))}
              value={direction}
              onChange={(d) => onChangeAction(timingOf(d, days))}
              trigger={
                <Button type="button" variant="secondary" size="sm" disabled={readOnly} className="gap-1">
                  {t(`templateEditor.direction.${direction}`)}
                  <Icon icon={ArrowDown01Icon} size="sm" />
                </Button>
              }
            />
            <span>{anchor}</span>
          </div>
          <p className="mt-1.5 text-hint text-tertiary">{t("templateEditor.dayOffHint")}</p>
        </Row>

        <Row label={t("templateEditor.whoDoesIt")} htmlFor={`${id}-assignee`}>
          {item.kind === "SIGN" ? (
            <p className="py-1.5 text-body text-primary">{assigneeKindText(t, "TARGET", type)}</p>
          ) : (
            <div className="flex flex-col gap-2">
              <SearchableSelect
                id={`${id}-assignee`}
                options={assigneeKinds.map((k) => ({ value: k, label: assigneeKindText(t, k, type) }))}
                value={item.assigneeKind}
                onChange={(v) => v && onChangeAction({
                  assigneeKind: v as TemplateAssigneeKind,
                  assigneeUserId: v === "SPECIFIC_USER" ? item.assigneeUserId : null,
                  assigneeName: v === "SPECIFIC_USER" ? item.assigneeName : null,
                  assigneeProblem: null,
                })}
                findLabel={t("templateEditor.findAssignee")}
                clearable={false}
                disabled={readOnly}
                className="h-8"
              />
              {item.assigneeKind === "SPECIFIC_USER" && (
                <UserPickerField
                  value={item.assigneeUserId ? { id: item.assigneeUserId, firstName: item.assigneeName ?? "" } : null}
                  disabled={readOnly}
                  onChange={(u) => onChangeAction({
                    assigneeUserId: u?.id ?? null,
                    assigneeName: u ? displayName(u) || u.email || null : null,
                    assigneeProblem: null,
                  })}
                />
              )}
              {item.assigneeKind === "SPECIFIC_USER" && item.assigneeProblem && (
                <p role="alert" className="flex items-center gap-1.5 text-hint text-status-pending-text">
                  <Icon icon={Alert02Icon} size="sm" />
                  {t("sidePanel.assigneeProblem", { problem: t(`assigneeProblem.${item.assigneeProblem}`) })}
                </p>
              )}
            </div>
          )}
        </Row>

        <Row label={t("templateEditor.waitsForLabel")}>
          <div className="flex flex-wrap items-center gap-1.5">
            {waitsOn.map((o) => (
              <span key={o.key} className="inline-flex h-7 items-center gap-1 rounded-pill bg-mist pl-2.5 pr-1 text-label text-primary">
                {o.title.trim() || untitled}
                <span className="text-tertiary">· {dueText(t, type, o)}</span>
                {!readOnly && (
                  <button type="button" aria-label={t("templateEditor.removeWait", { title: o.title.trim() || untitled })}
                    onClick={() => onChangeAction({ waitsFor: item.waitsFor.filter((k) => k !== o.key) })}
                    className="grid size-5 place-items-center rounded-pill text-tertiary hover:bg-subtle hover:text-primary">
                    <Icon icon={Cancel01Icon} size="sm" className="size-3" />
                  </button>
                )}
              </span>
            ))}
            {!readOnly && (
              <Popover open={waitPicking} onOpenChange={setWaitPicking}>
                <PopoverTrigger asChild>
                  <Button type="button" variant="ghost" size="sm" glyph="add" className="text-accent-text">
                    {t("templateEditor.add")}
                  </Button>
                </PopoverTrigger>
                <PopoverContent align="start" className="w-80 p-1">
                  {canWaitOn.length === 0 ? (
                    <p className="px-2.5 py-2 text-hint text-tertiary">{t("templateEditor.noOthers")}</p>
                  ) : (
                    <ul className="max-h-64 overflow-y-auto">
                      {canWaitOn.map((o) => (
                        <li key={o.key}>
                          <button type="button"
                            onClick={() => { onChangeAction({ waitsFor: [...item.waitsFor, o.key] }); setWaitPicking(false); }}
                            className="flex w-full flex-col items-start rounded-control px-2.5 py-1.5 text-left hover:bg-subtle">
                            <span className="text-body text-primary">{o.title.trim() || untitled}</span>
                            <span className="text-hint text-tertiary">{dueText(t, type, o)}</span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                </PopoverContent>
              </Popover>
            )}
          </div>
        </Row>

        <TaskKindConfigFields
          idPrefix={id}
          kind={item.kind}
          onLinkPage={onLinkPage(type, item)}
          attributeIds={item.attributeIds}
          lockedAttributeIds={item.lockedAttributeIds}
          categoryId={item.categoryId}
          materials={item.materials}
          formId={item.formId}
          templateId={item.templateId ?? null}
          disabled={readOnly}
          onChange={(patch) => {
            if (item.kind === "SIGN" && patch.templateId !== undefined && !item.title.trim()) {
              const document = (documentTemplates ?? []).find((d) => d.id === patch.templateId);
              if (document) {
                onChangeAction({ ...patch, title: t("addTask.signTitle", { document: document.name }) });
                return;
              }
            }
            onChangeAction(patch);
          }}
        />
        {item.kind === "SIGN" && <p className="text-hint text-tertiary">{t("templateEditor.signHint")}</p>}

        {reason && (
          <p className="text-hint text-tertiary">
            {t("templateEditor.draftNote", { missing: t(`templateEditor.missing.${reason}`) })}
          </p>
        )}
      </div>

      <div className="flex items-center gap-2">
        {!readOnly && (
          <Button type="button" variant="secondary" className="text-status-declined-text" onClick={onDeleteAction}>
            {t("templateEditor.deleteTask")}
          </Button>
        )}
        <span className="flex-1" />
        <Button type="button" onClick={onCloseAction}>{tCommon("actions.done")}</Button>
      </div>
    </div>
  );
}

/** One property: its name in a column of its own, the value beside it; no lines between rows. */
function Row({ label, htmlFor, children }: { label: string; htmlFor?: string; children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-[132px_1fr] items-start gap-3">
      {htmlFor ? (
        <label htmlFor={htmlFor} className="pt-1.5 text-label font-medium text-secondary">{label}</label>
      ) : (
        <span className="pt-1.5 text-label font-medium text-secondary">{label}</span>
      )}
      <div className="min-w-0">{children}</div>
    </div>
  );
}
