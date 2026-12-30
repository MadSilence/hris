"use client";

import * as React from "react";
import { useTranslations } from "next-intl";

/**
 * "Check spam or resend" under every "check your email". Once a resend is refused it offers no more; the limit is the
 * server's. `onResend` answers null when sent, or the refusal's sentence. `sentText`: what a sent one says where
 * "Sent again" could be untrue, because the server does not say whether the email is known.
 */
export function ResendLine({ onResend, onSent, kind = "link", sentText }: {
  onResend: () => Promise<string | null>;
  onSent?: () => void;
  kind?: "link" | "code";
  sentText?: string;
}) {
  const t = useTranslations("auth");
  const [state, setState] = React.useState<"idle" | "busy" | "sent" | "stopped">("idle");

  const resend = async () => {
    if (state === "busy") return;
    setState("busy");
    const refused = await onResend();
    setState(refused ? "stopped" : "sent");
    if (!refused) onSent?.();
  };

  const line = "text-label font-normal text-tertiary";
  if (state === "stopped") return <p className={line}>{kind === "code" ? t("resend.codeTooOften") : t("resend.tooOften")}</p>;
  if (state === "sent") {
    return (
      <p className={line} role="status">
        {sentText ?? (kind === "code" ? t("resend.codeSent") : `${t("resend.sent")} ${t("resend.sentHint")}`)}
      </p>
    );
  }
  return (
    <p className={line}>
      {kind === "code" ? t("resend.codeQuestion") : t("resend.question")}{" "}
      {state === "busy"
        ? t("busy.resending")
        : t.rich("resend.action", {
            link: (chunks) => (
              <button type="button" onClick={resend}
                      className="text-hint font-medium text-accent-text underline-offset-4 hover:underline">
                {chunks}
              </button>
            ),
          })}
    </p>
  );
}
