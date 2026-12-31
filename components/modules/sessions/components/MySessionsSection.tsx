"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import type { IconSvgElement } from "@hugeicons/react";
import { AiMagicIcon, ComputerIcon, LaptopIcon, SmartPhone01Icon } from "@hugeicons/core-free-icons";
import { Icon } from "@/components/desact/icon";

import { Button } from "@/components/desact/button";
import { Skeleton } from "@/components/desact/skeleton";
import { ErrorState } from "@/components/feedback/ErrorState";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { useDateFormatter } from "@/lib/date";
import { messageForError } from "@/lib/errors/errorMessages";
import { showError } from "@/lib/errors/errorToast";
import type { SessionDTO } from "@/api/modules/sessions/dto";
import { useEndMyOtherSessions, useEndMySession, useMySessions } from "@/components/modules/sessions/hooks";
import { describeUserAgent } from "./describeUserAgent";
import { deviceOf } from "./deviceOf";

/** A phone, a laptop or a desk machine, read off the browser's own description; an outside AI client has its own mark. */
const deviceIcon = (s: SessionDTO): IconSvgElement => {
  if (s.authMethod === "OAUTH_CLIENT") return AiMagicIcon;
  const { device } = deviceOf(s.userAgent);
  if (device === "iPhone" || device === "iPad" || device === "Android") return SmartPhone01Icon;
  return device === "Mac" ? LaptopIcon : ComputerIcon;
};

/**
 * "Signed-in Sessions" on a person's own preferences: every browser signed in as them, and a way to end any but this one — or all the others at once,
 * which is what somebody does when a laptop goes missing.
 *
 * This browser's session is marked and has no button: ending it is signing out, which has its own place.
 */
export const MySessionsSection: React.FC = () => {
  const t = useTranslations("auth");
  const formatDisplayDate = useDateFormatter();
  const sessions = useMySessions();
  const endOne = useEndMySession();
  const endOthers = useEndMyOtherSessions();
  const [confirmOthers, setConfirmOthers] = React.useState(false);
  const [othersError, setOthersError] = React.useState<string | null>(null);

  if (sessions.isLoading) {
    return (
      <div className="space-y-2">
        {[0, 1].map((i) => (
          <Skeleton key={i} className="h-12 w-full" />
        ))}
      </div>
    );
  }
  if (sessions.error) return <ErrorState error={sessions.error} />;

  const rows = sessions.data ?? [];
  const others = rows.filter((s) => !s.isCurrent);

  const endAllOthers = async () => {
    setOthersError(null);
    try {
      await endOthers.mutateAsync();
      setConfirmOthers(false);
    } catch (error) {
      setOthersError(messageForError(error));
    }
  };

  return (
    <div>
      <ul>
        {rows.map((s) => (
          <li key={s.id} className="flex min-h-12 items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <Icon icon={deviceIcon(s)} className="flex-none text-tertiary" />
              <div className="min-w-0">
                <p className="truncate text-body font-medium text-primary">
                  {s.authMethod === "OAUTH_CLIENT"
                      ? t("sessions.outsideClient", { client: s.clientName ?? s.clientHost ?? "", host: s.clientHost ?? "" })
                      : describeUserAgent(s.userAgent, t)}
                </p>
                <p className="truncate text-label font-normal text-tertiary">
                  {s.isCurrent
                    ? t("sessions.activeNow")
                    : t("sessions.lastActive", { when: formatDisplayDate(s.lastSeenAt, { style: "medium" }) })}
                </p>
              </div>
            </div>
            {s.isCurrent ? (
              <StatusBadge status="active" label={t("sessions.thisBrowser")} />
            ) : (
              <Button
                type="button"
                variant="secondary"
                size="sm"
                disabled={endOne.isPending && endOne.variables === s.id}
                onClick={() => endOne.mutate(s.id, { onError: (error) => showError(error) })}
              >
                {t("sessions.signOut")}
              </Button>
            )}
          </li>
        ))}
      </ul>

      {others.length > 0 && (
        <Button type="button" variant="secondary" size="sm" className="mt-3" onClick={() => setConfirmOthers(true)}>
          {t("sessions.signOutOthers")}
        </Button>
      )}

      <ConfirmActionModal
        isOpen={confirmOthers}
        title={t("sessions.confirmOthers.title")}
        description={t("sessions.confirmOthers.description", { count: others.length })}
        confirmLabel={t("sessions.signOut")}
        isLoading={endOthers.isPending}
        errorMessage={othersError}
        onConfirmAction={endAllOthers}
        onCancelAction={() => {
          setConfirmOthers(false);
          setOthersError(null);
        }}
      />
    </div>
  );
};
