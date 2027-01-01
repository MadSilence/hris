"use client";

import { useEffect, useRef, useState, type FC, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { CheckmarkCircle02Icon, LinkOffIcon, MailRemove01Icon } from "@hugeicons/core-free-icons";
import { Button, buttonVariants } from "@/components/desact/button";
import type { IconSvgElement } from "@/components/desact/icon";
import { NodRing } from "@/components/desact/nod";
import { LinkLoadFailed } from "@/components/feedback/LinkLoadFailed";
import { ActionStatus } from "@/components/models/ActionStatus";
import { AuthHeading, AuthSplit } from "@/components/modules/auth/layout";
import type { AuthBrand } from "@/models/company";
import { undoUnsubscribeEmailAction, unsubscribeEmailAction } from "@/components/modules/email/actions";
import { INBOX_SETTINGS_HREF } from "@/components/modules/notifications/inbox/hrefs";
import { isUnexpectedCode } from "@/lib/errors/errorMessages";
import type { ActionResult } from "@/lib/errors/withActionError";
import type { UnsubscribeResult } from "@/models/email";

type State =
  | { kind: "working" }
  | { kind: "done"; result: UnsubscribeResult }
  | { kind: "undone"; categories: string[] }
  | { kind: "invalid" }
  | { kind: "unanswered" };

/** A link the backend refused is no longer good; a request it never answered says nothing about the link. */
const refusalOf = (res: Pick<ActionResult, "code">): State =>
  ({ kind: !res.code || isUnexpectedCode(res.code) ? "unanswered" : "invalid" });

/**
 * Switches the emails off once the page is open, says which, and offers the undo. The inbox is never
 * touched. A link that no longer works says so instead of failing.
 */
export function UnsubscribeContainer({ token, brand, unanswered = false }: { token: string | null; brand: AuthBrand; unanswered?: boolean }) {
  const t = useTranslations("notifications");
  const [state, setState] = useState<State>({ kind: unanswered ? "unanswered" : token ? "working" : "invalid" });
  const [undoing, setUndoing] = useState(false);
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
    setUndoing(true);
    const res = await undoUnsubscribeEmailAction(token, changed);
    setUndoing(false);
    setState(res.status === ActionStatus.SUCCESS ? { kind: "undone", categories: changed } : refusalOf(res));
  };

  const named = (categories: string[]) => ({
    categories: categories.map((c) => t(`categories.${c}` as "categories.APPROVALS")).join(", "),
    b: (chunks: ReactNode) => <b className="font-medium text-primary">{chunks}</b>,
  });
  const settings = <a href={INBOX_SETTINGS_HREF} className={buttonVariants({ variant: "ghost", className: "text-accent-text" })}>{t("unsubscribe.settings")}</a>;

  return (
    <AuthSplit brand={brand}>
      {state.kind === "working" && (
        <div className="flex flex-col items-center gap-4">
          <NodRing />
          <p className="text-body text-secondary">{t("unsubscribe.working")}</p>
        </div>
      )}
      {state.kind === "unanswered" && <LinkLoadFailed />}
      {state.kind === "invalid" && (
        <Said
          icon={LinkOffIcon}
          title={t("unsubscribe.invalidTitle")}
          lead={t("unsubscribe.invalidBody")}
          actions={<a href="/login" className={buttonVariants({ size: "lg" })}>{t("unsubscribe.goToLogin")}</a>}
        />
      )}
      {state.kind === "done" && (
        <Said
          icon={MailRemove01Icon}
          accent
          title={t("unsubscribe.title")}
          lead={state.result.categories.length > 0 ? t.rich("unsubscribe.body", named(state.result.categories)) : t("unsubscribe.bodyNothing")}
          actions={
            <>
              {state.result.changed.length > 0 && (
                <Button type="button" variant="secondary" loading={undoing} onClick={() => void undo(state.result.changed)}>
                  {t("unsubscribe.undo")}
                </Button>
              )}
              {settings}
            </>
          }
          after={t("unsubscribe.close")}
        />
      )}
      {state.kind === "undone" && (
        <Said
          icon={CheckmarkCircle02Icon}
          accent
          title={t("unsubscribe.undoneTitle")}
          lead={t.rich("unsubscribe.undone", named(state.categories))}
          actions={settings}
          after={t("unsubscribe.close")}
        />
      )}
    </AuthSplit>
  );
}

/** Centred, unlike the login steps this stands among: there is nothing here to fill in. */
const Said: FC<{ icon: IconSvgElement; accent?: boolean; title: string; lead: ReactNode; actions: ReactNode; after?: string }> = ({
  icon, accent = false, title, lead, actions, after,
}) => (
  <div className="flex flex-col items-center gap-7 text-center [&_.auth-step-head]:items-center">
    <AuthHeading icon={icon} tone={accent ? "accent" : "grey"} title={title} lead={lead} />
    <div className="flex flex-wrap justify-center gap-2">{actions}</div>
    {after && <p className="text-label font-normal text-tertiary">{after}</p>}
  </div>
);
