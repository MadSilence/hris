"use client";

import { ActionError } from "@/lib/errors/ActionError";
import { useState } from "react";
import { useTranslations } from "next-intl";
import { ActionStatus } from "@/components/models/ActionStatus";
import { GuestFormPage } from "@/components/modules/forms/fill";
import type { GuestBrand } from "@/components/ui/GuestPage";
import type { FileAnswer } from "@/models/forms";
import type { JoinerForm } from "@/models/lifecycle";
import { joinerAnswerAction, joinerFormFileAction } from "@/components/modules/lifecycle/actions/joinerActions";
import { joinerHref } from "./JoinerLinkPage";

/** One of a new joiner's forms, with the way back to their tasks. */
export function JoinerFormPage({
  token,
  taskId,
  joiner,
  brand,
}: {
  token: string;
  taskId: string;
  joiner: JoinerForm;
  brand: GuestBrand;
}) {
  const t = useTranslations("formsFill");
  const tLifecycle = useTranslations("lifecycle");
  const tJoiner = useTranslations("joiner");
  const { form } = joiner;
  // The link stays valid after the last task: the way back stays, and the thanks is said here too.
  const [allDone, setAllDone] = useState(false);

  const upload = async (file: File): Promise<FileAnswer> => {
    const body = new FormData();
    body.set("token", token);
    body.set("taskId", taskId);
    body.set("file", file);
    const res = await joinerFormFileAction(body);
    if (res.status === ActionStatus.SUCCESS && res.data) return res.data;
    throw new ActionError({ ...res, errorMessage: res.errorMessage ?? tLifecycle("shared.answersNotSent") });
  };

  const submit = async (answers: Record<string, unknown>) => {
    const res = await joinerAnswerAction({ token, taskId, answers });
    if (res.status !== ActionStatus.SUCCESS) return res.errorMessage ?? tLifecycle("shared.answersNotSent");
    if (res.data && (res.data.tasks ?? []).every((task) => task.status !== "OPEN")) setAllDone(true);
    return null;
  };

  return (
    <GuestFormPage
      form={form}
      personName={joiner.personName}
      brand={brand}
      back={{ href: joinerHref.page(token), label: t("joiner.back") }}
      onUpload={upload}
      onSubmit={submit}
    >
      {allDone && <p className="pb-8 text-center text-body text-secondary">{tJoiner("page.allDoneTitle")}</p>}
    </GuestFormPage>
  );
}
