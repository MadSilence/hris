"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Rocket01Icon } from "@hugeicons/core-free-icons";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { ErrorState } from "@/components/feedback/ErrorState";
import { FormError } from "@/components/feedback/FormError";
import { ActionStatus } from "@/components/models/ActionStatus";
import { requestGoLiveAction } from "@/components/modules/demo/actions/goLiveActions";
import { useGoLivePreview, useInvalidateDemo } from "@/components/modules/demo/hooks";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { SegmentedControl } from "@/components/ui/SegmentedControl";
import { SettingsSection } from "@/components/ui/SettingsSheet";
import { showSuccess } from "@/lib/errors/errorToast";
import { GO_LIVE_KINDS, keepKey, type GoLiveCountKey, type GoLivePreview } from "@/models/demo";

const COUNT_KEYS: GoLiveCountKey[] = [
  "samplePeople",
  "timeOffRequests",
  "processes",
  "documents",
  "attendanceEntries",
  "automationRuns",
  "reviewCycles",
  "tasks",
  "posts",
  "notes",
  "formAnswers",
  "assistantChats",
  "plannedChanges",
  "journalLines",
];

/** Asking noddo to make the company real. The list of what goes opens in place; one way only, nothing here leads back. */
export function GoLiveSection() {
  const t = useTranslations("demo.goLive");
  const preview = useGoLivePreview(true);
  const invalidate = useInvalidateDemo();
  const [open, setOpen] = useState(false);
  const demo = preview.data?.isDemo;

  const activate = async (): Promise<string | null> => {
    const res = await requestGoLiveAction([]);
    if (res.status !== ActionStatus.SUCCESS) return res.errorMessage ?? t("failed");
    setOpen(false);
    showSuccess(t("requestedToast"));
    await invalidate();
    return null;
  };

  return (
    <div className="border-t border-divider first:border-t-0">
      <SettingsSection icon={Rocket01Icon} title={t("title")}>
        {preview.error ? (
          <ErrorState error={preview.error} compact onRetry={() => void preview.refetch()} />
        ) : !preview.data ? (
          <span className="shimmer h-15 w-full rounded-control bg-mist" aria-hidden />
        ) : (
          <div className="flex items-center gap-5">
            <p className="flex-1 text-body text-secondary">{demo ? t("description") : t("empty.body")}</p>
            {!(open && demo) && (
              <Button type="button" onClick={() => setOpen(true)}>
                <Icon icon={Rocket01Icon} size="sm" />
                {t("open")}
              </Button>
            )}
          </div>
        )}
      </SettingsSection>
      {preview.data && demo && open && <Choose preview={preview.data} onClose={() => setOpen(false)} />}
      <ConfirmActionModal
        isOpen={open && demo === false}
        title={t("confirm.title")}
        description={t("empty.body")}
        confirmLabel={t("confirm.confirm")}
        onRunAction={activate}
        onCancelAction={() => setOpen(false)}
      />
    </div>
  );
}

/** What going live deletes and what to keep of the example's set-up, then one confirmation. */
function Choose({ preview, onClose }: { preview: GoLivePreview; onClose: () => void }) {
  const { items, counts } = preview;
  const t = useTranslations("demo.goLive");
  const invalidate = useInvalidateDemo();
  const [keep, setKeep] = useState<Record<string, boolean>>({});
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setKeep(Object.fromEntries(items.map((i) => [keepKey(i), i.keep])));
  }, [items]);

  const byKind = useMemo(
    () => GO_LIVE_KINDS.map((kind) => ({ kind, rows: items.filter((i) => i.kind === kind) })).filter((g) => g.rows.length > 0),
    [items],
  );

  const send = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await requestGoLiveAction(Object.entries(keep).filter(([, k]) => k).map(([key]) => key));
      if (res.status !== ActionStatus.SUCCESS) {
        setError(res.errorMessage ?? null);
        return;
      }
      setConfirming(false);
      showSuccess(t("requestedToast"));
      await invalidate();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 px-[34px] pb-8">
      <section className="space-y-3">
        <h3 className="text-card-title text-primary">{t("goes.title")}</h3>
        <ul className="list-disc space-y-1 pl-5 text-body text-primary">
          {COUNT_KEYS.filter((key) => (counts[key] ?? 0) > 0).map((key) => (
            <li key={key}>{t(`goes.${key}`, { count: counts[key] ?? 0 })}</li>
          ))}
        </ul>
      </section>

      {byKind.length > 0 && (
        <section className="space-y-4">
          <div className="space-y-1">
            <h3 className="text-card-title text-primary">{t("list.title")}</h3>
            <p className="text-body text-tertiary">{t("list.body")}</p>
          </div>
          {byKind.map(({ kind, rows }) => (
            <div key={kind} className="space-y-2">
              <div className="flex items-center justify-between gap-3">
                <h4 className="text-body font-medium text-primary">{t(`list.kind.${kind}`)}</h4>
                <div className="flex gap-2">
                  <Button type="button" variant="ghost" size="sm"
                    onClick={() => setKeep((k) => ({ ...k, ...Object.fromEntries(rows.map((r) => [keepKey(r), true])) }))}>
                    {t("list.keepAll")}
                  </Button>
                  <Button type="button" variant="ghost" size="sm"
                    onClick={() => setKeep((k) => ({ ...k, ...Object.fromEntries(rows.map((r) => [keepKey(r), false])) }))}>
                    {t("list.deleteAll")}
                  </Button>
                </div>
              </div>
              <ul className="divide-y divide-divider rounded-control border border-divider">
                {rows.map((row) => (
                  <li key={keepKey(row)} className="flex items-center justify-between gap-3 px-3 py-2">
                    <div className="min-w-0">
                      <p className="truncate text-body text-primary">{row.name}</p>
                      <p className="text-hint text-tertiary">
                        {row.usedBy?.length
                          ? t("list.usedBy", { names: row.usedBy.map((u) => u.name).join(", ") })
                          : t(`list.reason.${row.reason}`)}
                      </p>
                    </div>
                    <SegmentedControl<"keep" | "delete">
                      fill={false}
                      aria-label={row.name}
                      value={keep[keepKey(row)] ? "keep" : "delete"}
                      onChange={(v) => setKeep((k) => ({ ...k, [keepKey(row)]: v === "keep" }))}
                      options={[
                        { value: "keep", label: t("list.keep") },
                        { value: "delete", label: t("list.delete") },
                      ]}
                    />
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </section>
      )}
      <FormError message={confirming ? null : error} />
      <div className="flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={onClose}>{t("list.cancel")}</Button>
        <Button type="button" onClick={() => setConfirming(true)}>{t("request")}</Button>
      </div>

      <ConfirmActionModal
        isOpen={confirming}
        title={t("confirm.title")}
        description={t("confirm.body")}
        confirmLabel={t("confirm.confirm")}
        destructive
        isLoading={busy}
        errorMessage={error}
        onConfirmAction={send}
        onCancelAction={() => {
          setConfirming(false);
          setError(null);
        }}
      />
    </div>
  );
}
