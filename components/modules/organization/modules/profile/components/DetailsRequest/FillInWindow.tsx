"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { InformationCircleIcon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Dialog, DialogCancel, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { Icon } from "@/components/desact/icon";
import { Skeleton } from "@/components/desact/skeleton";
import { ErrorState } from "@/components/feedback/ErrorState";
import { FormError } from "@/components/feedback/FormError";
import { ActionStatus } from "@/components/models/ActionStatus";
import { withStepUpAction } from "@/components/modules/mfa/stepUp";
import { updateUserAction } from "@/components/modules/organization/modules/profile/actions/updateUserAction";
import { useRefreshPerson } from "@/components/modules/organization/modules/profile/hooks/useUserEmployments";
import { useFieldNames, useInvalidateProfileChanges } from "@/components/modules/profileChanges";
import { ConfirmCancelModal, useConfirmDiscard } from "@/components/ui/ConfirmCancelModal";
import { messageForError } from "@/lib/errors/errorMessages";
import { showSuccess } from "@/lib/errors/errorToast";
import type { Attribute } from "@/models/attribute/Attribute";
import type { AskedDetail } from "@/models/profileChanges";
import type { FieldDTO } from "@/models/user/fields";
import type { User } from "@/models/user/User";
import { AttributeRow, EmergencyContactsRow } from "../PersonalInfoContainer/components/AttributeRow";
import { ApprovalNote } from "../PersonalInfoContainer/components/ProfileChange";
import { SystemRow } from "../PersonalInfoContainer/components/SystemRow";
import { attrRowId, refusedAttributes, useCustomFieldsDraft, useSystemFieldsDraft } from "../PersonalInfoContainer/drafts";

const NOBODY: ReadonlySet<string> = new Set();
const noop = () => undefined;

type Section = { name: string | null; key: string | null; fields: AskedDetail[] };

const sectionsOf = (fields: AskedDetail[]): Section[] => {
  const out = new Map<string, Section>();
  for (const field of fields) {
    const id = field.sectionLabel ?? "";
    if (!out.has(id)) out.set(id, { name: field.sectionLabel, key: field.sectionKey, fields: [] });
    out.get(id)!.fields.push(field);
  }
  return [...out.values()];
};

/**
 * Only the fields that were asked for, by section. What is left blank stays asked for, so Save never waits for all of it.
 * It opens before the record is there (`user` undefined) and holds the place until it is.
 */
export function FillInWindow({ user, asked, title, lead, loadError, attributes, systemFields, onCloseAction }: {
  user: User | undefined;
  asked: AskedDetail[];
  title: string;
  lead: string | null;
  loadError?: Error | null;
  attributes: Attribute[];
  systemFields: FieldDTO[];
  onCloseAction: () => void;
}) {
  const t = useTranslations("profileChanges");
  const tCommon = useTranslations("common");
  const tOrganization = useTranslations("organization");
  const { savedWaiting } = useFieldNames();
  const refreshPerson = useRefreshPerson();
  const invalidate = useInvalidateProfileChanges();

  // The rows stay as they were when the window opened: a field given meanwhile does not jump out from under the reader.
  const [fields] = React.useState(asked);
  const asking = React.useMemo(() => new Map(fields.map((f) => [f.field, f])), [fields]);
  const shown = React.useMemo(() => attributes.filter((a) => asking.has(attrRowId(a.id))), [attributes, asking]);
  const builtIn = React.useMemo(() => systemFields.filter((f) => asking.has(f.id)), [systemFields, asking]);
  const custom = useCustomFieldsDraft({ user, attributes: shown, shown, isEditing: true });
  const system = useSystemFieldsDraft({ user, fields: builtIn, requiredFields: NOBODY, isEditing: true });
  const { open: openSystem } = system;
  const { open: openCustom } = custom;
  const opened = React.useRef(false);
  React.useEffect(() => {
    if (opened.current || !user) return;
    opened.current = true;
    openCustom();
    openSystem(user);
  }, [openCustom, openSystem, user]);

  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const bodyRef = React.useRef<HTMLFormElement>(null);
  const discard = useConfirmDiscard({ dirty: custom.changedIds.size + system.changedIds.size > 0, busy, onClose: onCloseAction });

  const showFirstError = () => {
    const row = bodyRef.current?.querySelector<HTMLElement>("[data-record-error='true']");
    row?.scrollIntoView?.({ block: "center" });
    row?.querySelector<HTMLElement>("input, textarea, button")?.focus({ preventScroll: true });
  };

  const save = async () => {
    if (!user) return;
    if (custom.errors.size + system.errors.size > 0) {
      showFirstError();
      return;
    }
    const values = custom.changes();
    const builtInValues = system.changes();
    if (Object.keys(values).length + Object.keys(builtInValues).length === 0) {
      onCloseAction();
      return;
    }
    const waits = [...custom.asked().map((a) => attrRowId(a.id)), ...system.asked().map((f) => f.id)];
    setBusy(true);
    setError(null);
    try {
      const result = await withStepUpAction(() => updateUserAction({
        userId: user.id,
        version: user.version,
        ...builtInValues,
        ...(Object.keys(values).length > 0 ? { attributes: values } : {}),
      }));
      if (result.status !== ActionStatus.SUCCESS) {
        const onRows = refusedAttributes(result.fieldErrors, shown);
        custom.refuse(onRows);
        if (Object.keys(onRows).length === 0) setError(result.errorMessage ?? null);
        else window.setTimeout(showFirstError, 0);
        return;
      }
      await Promise.all([refreshPerson(user.id), invalidate()]);
      showSuccess(waits.length > 0
        ? savedWaiting(fields.filter((f) => waits.includes(f.field)).map((f) => ({
          label: f.label,
          // A field named here in other words than on the profile is one thing, however many it can hold.
          systemKey: shown.find((a) => attrRowId(a.id) === f.field && a.name === f.label)?.systemKey,
          sectionKey: f.sectionKey,
          section: f.sectionLabel,
        })))
        : tOrganization("profile.record.saved"));
      onCloseAction();
    } catch (e) {
      setError(messageForError(e));
    } finally {
      setBusy(false);
    }
  };

  const row = (detail: AskedDetail, noted: boolean) => {
    if (!user) return null;
    const props = { user, isEditing: true, clashes: NOBODY, onEditAction: noop, asked: true, approvalNote: detail.asks && !noted };
    const attribute = shown.find((a) => attrRowId(a.id) === detail.field);
    if (attribute) {
      return attribute.systemKey === "EMERGENCY_CONTACTS"
        ? <EmergencyContactsRow key={detail.field} attribute={attribute} custom={custom} {...props} />
        : <AttributeRow key={detail.field} attribute={attribute} custom={custom} hidden={false} {...props} />;
    }
    const field = builtIn.find((f) => f.id === detail.field);
    return field && (
      <SystemRow key={detail.field} field={field} system={system} requiredFields={NOBODY} scheduledChanges={undefined} provenance={undefined} {...props} />
    );
  };

  return (
    <>
      <Dialog open onOpenChange={(open) => !open && discard.requestClose()}>
        <DialogContent size="md" className="sm:max-w-[640px]" {...(lead ? {} : { "aria-describedby": undefined })}>
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            {lead && <DialogDescription>{lead}</DialogDescription>}
          </DialogHeader>
          <form
            ref={bodyRef}
            noValidate
            className="flex min-w-0 flex-col gap-5"
            onSubmit={(e) => {
              e.preventDefault();
              void save();
            }}
          >
            {loadError && !user && <ErrorState error={loadError} />}
            {!user && !loadError && fields.map((f) => (
              <div key={f.field} className="flex items-center gap-4" aria-busy="true">
                <Skeleton className="h-4 w-[210px] shrink-0" />
                <Skeleton className="h-10 flex-1" />
              </div>
            ))}
            {user && sectionsOf(fields).map((section) => {
              const noted = section.fields.length > 1 && section.fields.every((f) => f.asks);
              return (
                <section key={section.name ?? ""} aria-label={section.name ?? undefined}>
                  {section.name && <h3 className="text-body font-semibold text-primary">{section.name}</h3>}
                  {noted && <ApprovalNote section />}
                  {section.fields.map((f) => row(f, noted))}
                </section>
              );
            })}
            <FormError message={error} />
            <DialogFooter className="items-center gap-4 sm:justify-between">
              <p className="flex items-start gap-2 text-hint text-tertiary">
                <Icon icon={InformationCircleIcon} size="sm" className="mt-px" />
                {t("fillIn.later")}
              </p>
              <div className="flex flex-none gap-2">
                <DialogCancel onClick={discard.requestClose}>{tCommon("actions.cancel")}</DialogCancel>
                <Button type="submit" loading={busy} disabled={!user}>{tCommon("actions.save")}</Button>
              </div>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
      <ConfirmCancelModal {...discard.confirmProps} />
    </>
  );
}
