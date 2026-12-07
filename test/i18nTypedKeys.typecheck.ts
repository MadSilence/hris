/**
 * Proves the typed keys still bite. Never run — only compiled by `npm run typecheck`.
 *
 * The key types come only from `AppConfig` in `global.d.ts`. If that augmentation stopped applying, every key would
 * be accepted and the `@ts-expect-error` lines below would fail as unused.
 */
import { useTranslations } from "next-intl";
import { getTranslations } from "next-intl/server";

export function useTypedKeysProbe(): string[] {
  const t = useTranslations("common");
  return [
    t("actions.save"),
    // @ts-expect-error — not a key of messages/en/common.json
    t("actions.thisKeyDoesNotExist"),
  ];
}

export async function typedKeysProbeOnTheServer(): Promise<string> {
  // @ts-expect-error — a namespace that does not exist
  await getTranslations("noSuchNamespace");
  const t = await getTranslations("common");
  return t("values.yes");
}
