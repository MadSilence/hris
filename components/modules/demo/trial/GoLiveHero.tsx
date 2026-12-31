"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Alert02Icon, CheckmarkCircle02Icon, HourglassIcon, Mail01Icon, Rocket01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { ActionStatus } from "@/components/models/ActionStatus";
import { StatusHero, StatusHeroIconTile } from "@/components/ui/StatusHero";
import { useDateFormatter } from "@/lib/date";
import { showActionError } from "@/lib/errors/errorToast";
import type { GoLiveStatus } from "@/models/demo";
import { retryGoLiveAction } from "../actions/goLiveActions";
import { useInvalidateDemo } from "../hooks";
import { HERO_CARD } from "./heroCard";

/** The top block once going live was asked for: it says where that stands, and nothing of the trial. */
export function GoLiveHero({ status, onWrite }: { status: GoLiveStatus; onWrite: (() => void) | null }) {
  const t = useTranslations("demo.goLive");
  const formatDate = useDateFormatter();
  const invalidate = useInvalidateDemo();
  const [busy, setBusy] = useState(false);

  const retry = async () => {
    setBusy(true);
    try {
      const res = await retryGoLiveAction();
      if (res.status !== ActionStatus.SUCCESS) showActionError(res);
      else await invalidate();
    } finally {
      setBusy(false);
    }
  };

  if (status.status === "FAILED") {
    return (
      <StatusHero
        className={HERO_CARD}
        tone="neutral"
        media={<StatusHeroIconTile icon={Alert02Icon} />}
        title={t("state.failedTitle")}
        line={t("state.failedLine")}
        actions={
          <>
            <Button type="button" loading={busy} onClick={() => void retry()}>{t("retry")}</Button>
            {onWrite && (
              <Button type="button" variant="secondary" onClick={onWrite}>
                <Icon icon={Mail01Icon} size="sm" />
                {t("write")}
              </Button>
            )}
          </>
        }
      />
    );
  }
  if (status.status === "REQUESTED") {
    return (
      <StatusHero
        className={HERO_CARD}
        tone="neutral"
        media={<StatusHeroIconTile icon={HourglassIcon} />}
        title={t("state.requestedTitle")}
        line={t("state.requestedLine")}
        extra={
          status.requestedByName && status.requestedAt ? (
            <p className="-mt-1.5 text-hint text-tertiary">
              {t("requestedBy", { name: status.requestedByName, date: formatDate(status.requestedAt, { style: "medium" }) })}
            </p>
          ) : undefined
        }
      />
    );
  }
  return (
    <StatusHero
      className={HERO_CARD}
      tone="neutral"
      media={<StatusHeroIconTile icon={Rocket01Icon} />}
      title={t("state.runningTitle")}
      line={t("state.runningLine")}
    />
  );
}

/** Live: nothing of the trial is left to say. */
export function LiveHero({ canBook }: { canBook: boolean }) {
  const t = useTranslations("demo.goLive.state");
  return (
    <StatusHero
      className={HERO_CARD}
      tone="approved"
      media={<StatusHeroIconTile icon={CheckmarkCircle02Icon} />}
      title={t("liveTitle")}
      line={canBook ? t("liveLine") : t("liveLineWriteOnly")}
    />
  );
}
