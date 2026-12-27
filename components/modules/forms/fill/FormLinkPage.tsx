"use client";

import { ActionError } from "@/lib/errors/ActionError";
import { useTranslations } from "next-intl";
import { ActionStatus } from "@/components/models/ActionStatus";
import type { GuestBrand } from "@/components/ui/GuestPage";
import type { Answers, FileAnswer, FillForm } from "@/models/forms";
import { formLinkFileAction, submitFormLinkAction } from "../actions";
import { GuestFormPage } from "./GuestFormPage";

/** A form sent to somebody without an account, opened from its email: the link's token stands in for a sign-in. */
export function FormLinkPage({ token, personName, form, brand }: {
  token: string;
  personName: string | null;
  form: FillForm;
  brand: GuestBrand;
}) {
  const t = useTranslations("formsFill");

  const upload = async (file: File): Promise<FileAnswer> => {
    const body = new FormData();
    body.set("token", token);
    body.set("file", file);
    const res = await formLinkFileAction(body);
    if (res.status === ActionStatus.SUCCESS && res.data) return res.data;
    throw new ActionError({ ...res, errorMessage: res.errorMessage ?? t("link.notSent") });
  };

  const submit = async (answers: Answers): Promise<string | null> => {
    const res = await submitFormLinkAction({ token, answers });
    return res.status === ActionStatus.SUCCESS ? null : (res.errorMessage ?? t("link.notSent"));
  };

  return <GuestFormPage form={form} personName={personName} brand={brand} onUpload={upload} onSubmit={submit} />;
}
