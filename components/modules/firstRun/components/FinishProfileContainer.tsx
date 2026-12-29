"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

import { Button } from "@/components/desact/button";
import { NodRing } from "@/components/desact/nod";
import { ErrorState } from "@/components/feedback/ErrorState";
import { ActionStatus } from "@/components/models/ActionStatus";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { useAttributeGroups } from "@/components/modules/settings/modules/attributes/hooks/AttributeGroup/useAttributeGroups";
import { isAttributeEmpty, valueToSave } from "@/components/modules/attributeField/profile";
import { PersonalInfoAttributesRow } from "@/components/modules/organization/modules/profile/components/PersonalInfoContainer/components/PersonalInfoAttributesRow/PersonalInfoAttributesRow";
import { updateUserAction } from "@/components/modules/organization/modules/profile/actions/updateUserAction";
import { AuthBack } from "@/components/modules/auth/layout";
import { WELCOME_QK, useWelcome } from "@/components/modules/firstRun/hooks";
import { getWaitingOnMeQueryKey } from "@/components/modules/notifications/utils/notificationsQueryKeys";
import type { Attribute } from "@/models/attribute/Attribute";
import { WelcomeFrame, type FirstRunCompany } from "./FirstRunPieces";
import {
  ATTR_PREFIX,
  isBlankValue,
  ownEditableAttributes,
  ownSelfDescribedFields,
  SELF_DESCRIBED_KEYS,
  selfDescribedPatch,
  type SelfDescribedField,
} from "./ownFields";
import { SelfDescribedFieldRow } from "./SelfDescribedFieldRow";

/** An attribute's place in the request, as a refusal names it. */
const attributeKey = (id: string) => `attributes.${id}`;

/**
 * *Finish your profile*: the welcome's fields step alone, the person's own blank fields only; the list is taken once,
 * when the page opens. Save is one request, all or nothing: a refused field keeps the form as it was typed.
 */
export const FinishProfileContainer: React.FC<{ company: FirstRunCompany }> = ({ company }) => {
  const t = useTranslations("firstRun");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const queryClient = useQueryClient();
  const { userId } = useCurrentUser();
  const welcome = useWelcome();
  const groups = useAttributeGroups();

  const [fields, setFields] = React.useState<Attribute[] | null>(null);
  // The preferred name and the pronouns, blank ones, taken once with the rest; asked above the attributes.
  const [ownFields, setOwnFields] = React.useState<SelfDescribedField[]>([]);
  const [ownValues, setOwnValues] = React.useState<Record<string, unknown>>({});
  const [values, setValues] = React.useState<Record<string, unknown>>({});
  const [errors, setErrors] = React.useState<Record<string, string>>({});
  /** What the server refused, by the name the request carries the field under. */
  const [refused, setRefused] = React.useState<Record<string, string>>({});
  const [busy, setBusy] = React.useState(false);

  React.useEffect(() => {
    if (fields !== null || !welcome.data || groups.isLoading) return;
    const stored = welcome.data.values ?? {};
    setOwnFields(ownSelfDescribedFields(welcome.data).filter((id) => isBlankValue(stored[id])));
    setFields(
      ownEditableAttributes(welcome.data, groups.data).filter((attribute) =>
        isBlankValue(stored[`${ATTR_PREFIX}${attribute.id}`]),
      ),
    );
  }, [fields, welcome.data, groups.data, groups.isLoading]);

  const goBack = React.useCallback(() => {
    // Back where the person came from; opened on its own (a typed address), the product's home.
    if (window.history.length > 1) router.back();
    else router.push("/dashboard");
  }, [router]);

  const save = async () => {
    if (Object.keys(errors).length > 0) return;
    const filled: Record<string, unknown> = {};
    for (const attribute of fields ?? []) {
      const value = values[attribute.id];
      if (!isAttributeEmpty(attribute, value)) filled[attribute.id] = valueToSave(attribute, value);
    }
    const own = selfDescribedPatch(ownFields, ownValues, {});
    if (!userId || (Object.keys(filled).length === 0 && Object.keys(own).length === 0)) {
      goBack();
      return;
    }

    setBusy(true);
    setRefused({});
    const res = await updateUserAction({ userId, ...own, ...(Object.keys(filled).length > 0 ? { attributes: filled } : {}) });
    setBusy(false);
    if (res.status !== ActionStatus.SUCCESS) {
      const asked = [...ownFields.map((field) => SELF_DESCRIBED_KEYS[field]), ...(fields ?? []).map(({ id }) => attributeKey(id))];
      if (asked.some((key) => res.fieldErrors?.[key])) {
        setRefused(res.fieldErrors ?? {});
        return;
      }
      toast.error(res.errorMessage ?? t("finishProfile.saveFailed"), {
        action: { label: t("finishProfile.retry"), onClick: () => void saveRef.current() },
      });
      return;
    }
    // Home's card counts the blank fields left; it is asked again, so a finished profile takes the card away.
    void queryClient.invalidateQueries({ queryKey: WELCOME_QK });
    void queryClient.invalidateQueries({ queryKey: getWaitingOnMeQueryKey() });
    goBack();
  };

  const forget = (key: string) => setRefused(({ [key]: _gone, ...rest }) => rest);

  // Retry runs the latest save, with whatever is typed by then.
  const saveRef = React.useRef(save);
  saveRef.current = save;

  // Nothing to finish (an old link, a typed address): go back rather than show an empty form.
  const nothingToFinish = fields !== null && fields.length === 0 && ownFields.length === 0;
  React.useEffect(() => {
    if (nothingToFinish) goBack();
  }, [nothingToFinish, goBack]);

  if (welcome.error) return <ErrorState error={welcome.error} />;

  if (fields === null || nothingToFinish) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <NodRing size="md" label="" className="text-tertiary" />
      </div>
    );
  }

  return (
    <WelcomeFrame company={company} back={<AuthBack onClick={goBack} />}>
      <div className="fr-head-centred flex flex-col gap-2">
        <h1 className="text-auth-title text-primary">{t("finishProfile.title")}</h1>
        <p className="text-auth-lead text-secondary">{t("finishProfile.lead")}</p>
      </div>
      {fields.length + ownFields.length > 0 && (
        <div className="divide-y divide-divider">
          {ownFields.map((field) => (
            <SelfDescribedFieldRow
              key={field}
              field={field}
              value={ownValues[field]}
              error={refused[SELF_DESCRIBED_KEYS[field]]}
              onChange={(v) => {
                setOwnValues((current) => ({ ...current, [field]: v }));
                forget(SELF_DESCRIBED_KEYS[field]);
              }}
            />
          ))}
          {fields.map((attribute) => (
            <PersonalInfoAttributesRow
              compact
              key={attribute.id}
              attribute={attribute}
              rawValue={values[attribute.id]}
              isEdit
              serverError={refused[attributeKey(attribute.id)]}
              onChange={(v) => {
                setValues((current) => ({ ...current, [attribute.id]: v }));
                forget(attributeKey(attribute.id));
              }}
              onValidityChange={(error) =>
                setErrors((current) => {
                  if (error) return { ...current, [attribute.id]: error };
                  if (!(attribute.id in current)) return current;
                  const { [attribute.id]: _gone, ...rest } = current;
                  return rest;
                })}
            />
          ))}
        </div>
      )}
      <div className="flex flex-col gap-3">
        <Button type="button" size="lg" className="w-full" onClick={() => void save()} loading={busy} loadingLabel={tCommon("actions.saving")}>
          {t("finishProfile.save")}
        </Button>
        <button type="button" className="fr-skip" onClick={goBack}>
          {t("finishProfile.notNow")}
        </button>
      </div>
    </WelcomeFrame>
  );
};
