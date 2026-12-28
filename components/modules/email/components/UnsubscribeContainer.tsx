"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/desact/button";
import { NodRing } from "@/components/desact/nod";
import { Illustration } from "@/components/illustrations";
import { ActionStatus } from "@/components/models/ActionStatus";
import { undoUnsubscribeEmailAction, unsubscribeEmailAction } from "@/components/modules/email/actions";
import { LinkLoadFailed } from "@/components/feedback/LinkLoadFailed";
import { isUnexpectedCode } from "@/lib/errors/errorMessages";
import type { ActionResult } from "@/lib/errors/withActionError";
import type { UnsubscribeResult } from "@/models/email";

type State =
  | { kind: "working" }
  | { kind: "done"; result: UnsubscribeResult }
  | { kind: "undone" }
  | { kind: "invalid" }
  | { kind: "unanswered" };

/** A link the backend refused is no longer good; a request it never answered says nothing about the link. */
const refusalOf = (res: Pick<ActionResult, "code">): State =>
  ({ kind: !res.code || isUnexpectedCode(res.code) ? "unanswered" : "invalid" });

/**
 * Switches the emails off once the page is open, says which, and offers the undo. The inbox is never
 * touched. A link that no longer works says so instead of failing.
 */
export function UnsubscribeContainer({ token, unanswered = false }: { token: string | null; unanswered?: boolean }) {
  const t = useTranslations("notifications");
  const [state, setState] = useState<State>({ kind: unanswered ? "unanswered" : token ? "working" : "invalid" });
  const started = useRef(false);

  useEffect(() => {
    if (!token || started.current) return;
    started.current = true;
    void unsubscribeEmailAction(token).then((res) => {
      if (res.status === ActionStatus.SUCCESS && res.data) setState({ kind: "done", result: res.data });
      else setState(refusalOf(res));
    });
  }, [token]);

  const undo = async (changed: string[]) => {
    if (!token) return;
    const res = await undoUnsubscribeEmailAction(token, changed);
    setState(res.status === ActionStatus.SUCCESS ? { kind: "undone" } : refusalOf(res));
  };

  const categories = state.kind === "done"
    ? state.result.categories.map((c) => t(`categories.${c}` as "categories.APPROVALS")).join(", ")
    : "";

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-4 px-4 py-16 text-center">
      {state.kind === "working" && (
        <>
          <NodRing />
          <p className="text-body text-secondary">{t("unsubscribe.working")}</p>
        </>
      )}
      {state.kind === "unanswered" && <LinkLoadFailed />}
      {state.kind === "invalid" && (
        <>
          <Illustration scene="notifications" />
          <h1 className="text-section-title text-primary">{t("unsubscribe.invalidTitle")}</h1>
          <p className="text-body text-secondary">{t("unsubscribe.invalidBody")}</p>
        </>
      )}
      {state.kind === "done" && (
        <>
          <Illustration scene="notifications" />
          <h1 className="text-section-title text-primary">{t("unsubscribe.title")}</h1>
          <p className="text-body text-secondary">
            {state.result.categories.length > 0
              ? t("unsubscribe.body", { categories })
              : t("unsubscribe.bodyNothing")}
          </p>
          <div className="flex gap-2">
            {state.result.changed.length > 0 && (
              <Button type="button" variant="secondary" onClick={() => void undo(state.result.changed)}>{t("unsubscribe.undo")}</Button>
            )}
            <Button variant="ghost" asChild>
              <a href="/preferences">{t("unsubscribe.settings")}</a>
            </Button>
          </div>
        </>
      )}
      {state.kind === "undone" && (
        <>
          <Illustration scene="notifications" />
          <p className="text-body text-secondary">{t("unsubscribe.undone")}</p>
        </>
      )}
    </main>
  );
}
