"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Search01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/desact/dialog";
import { Icon } from "@/components/desact/icon";
import { Input } from "@/components/desact/input";
import { Skeleton } from "@/components/desact/skeleton";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { useForms } from "../hooks";
import { FormIconTile, useFormTitle } from "../shared";

export type PickedForm = { id: string; name: string; questionCount: number };

/** Which form to send, when the window was opened without one (Sent, a profile). */
export const FormPicker: React.FC<{ onPick: (form: PickedForm) => void; onCancel: () => void }> = ({ onPick, onCancel }) => {
  const t = useTranslations("formsAnswers");
  const tForms = useTranslations("forms");
  const tCommon = useTranslations("common");
  const formName = useFormTitle();
  const forms = useForms();
  const [query, setQuery] = React.useState("");
  const q = query.trim().toLocaleLowerCase();
  const list = (forms.data ?? []).filter((f) => !q || f.name.toLocaleLowerCase().includes(q));

  return (
    <>
      <DialogHeader className="pr-10">
        <DialogTitle>{t("send.pick.title")}</DialogTitle>
        <DialogDescription className="sr-only">{t("send.pick.title")}</DialogDescription>
      </DialogHeader>
      {forms.error ? (
        <ErrorState compact error={forms.error} title={t("send.pick.error")} onRetry={() => void forms.refetch()} />
      ) : forms.isLoading ? (
        <div className="flex flex-col gap-2" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-14 w-full" />
          ))}
        </div>
      ) : (forms.data ?? []).length === 0 ? (
        <EmptyState compact scene="forms" title={t("send.pick.emptyTitle")} description={t("send.pick.emptyLine")} />
      ) : (
        <div className="flex flex-col gap-3">
          <div className="relative">
            <Icon icon={Search01Icon} size="sm" className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-tertiary" />
            <Input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t("send.pick.search")}
              aria-label={t("send.pick.search")}
              className="pl-9"
            />
          </div>
          <ul className="flex max-h-[360px] flex-col overflow-y-auto">
            {list.map((f) => (
              <li key={f.id}>
                <button
                  type="button"
                  onClick={() => onPick({ id: f.id, name: f.name, questionCount: f.questionCount })}
                  className="flex w-full items-center gap-3 rounded-control px-2 py-2 text-left outline-none hover:bg-row-hover focus-visible:shadow-focus"
                >
                  <FormIconTile colour={f.look.colour} icon={f.look.icon} size="sm" />
                  <span className="min-w-0 flex-1 truncate text-body font-medium text-primary">{formName(f.name)}</span>
                  <span className="shrink-0 text-label font-normal text-tertiary">
                    {f.category ? tForms(`category.${f.category}`) : tForms("category.NONE")}
                  </span>
                </button>
              </li>
            ))}
            {list.length === 0 && <li className="px-2 py-2 text-body text-tertiary">{t("send.pick.noMatch", { query: query.trim() })}</li>}
          </ul>
        </div>
      )}
      <DialogFooter>
        <Button type="button" variant="secondary" onClick={onCancel}>
          {tCommon("actions.cancel")}
        </Button>
      </DialogFooter>
    </>
  );
};
