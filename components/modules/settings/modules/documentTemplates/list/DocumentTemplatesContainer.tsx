"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { AiMagicIcon, Alert02Icon, FileAddIcon, PencilEdit02Icon, Upload04Icon } from "@hugeicons/core-free-icons";
import { Badge } from "@/components/desact/badge";
import { Button } from "@/components/desact/button";
import { Icon, type IconSvgElement } from "@/components/desact/icon";
import { EmptyState } from "@/components/feedback/EmptyState";
import { ErrorState } from "@/components/feedback/ErrorState";
import { Illustration } from "@/components/illustrations";
import { useUnarchiveWithUndo } from "@/components/modules/archive";
import { useArchivedView } from "@/components/utils/useViewInAddress";
import { useAssistantShown } from "@/components/modules/assistant";
import { useAssistant } from "@/components/providers/AssistantContext";
import type { AttachedFile } from "@/models/assistant";
import { useDocumentCategories } from "@/components/hooks/useDocumentCategories";
import { SettingsCell, SettingsList, SettingsPage, SettingsRow, SettingsSheet } from "@/components/ui/SettingsSheet";
import { ActionStatus } from "@/components/models/ActionStatus";
import { ArchivedToggle } from "@/components/ui/ArchivedToggle";
import { PersonAvatar } from "@/components/ui/PersonAvatar";
import { messageForCode, messageForError } from "@/lib/errors/errorMessages";
import { showActionError, showError } from "@/lib/errors/errorToast";
import { useShortDates } from "@/lib/date";
import type { DocumentTemplate, TemplateImport } from "@/models/documentTemplates";
import { createTemplateAction, draftTemplateWithAiAction, retryImportAction } from "../actions";
import { useDocumentTemplates, useInvalidateTemplates, useTemplateImports, useWhoSigns } from "../hooks";
import { freeTemplateName, importedName, keepWriting, takeFailedDescription, templateHref, templateMark } from "../shared";
import { AddTemplateWindow } from "./AddTemplateWindow";
import { ImportWindow } from "./ImportWindow";
import { compareNames } from "@/lib/compareNames";

const matches = (query: string) => {
  const q = query.trim().toLocaleLowerCase();
  return (template: DocumentTemplate) => !q || template.name.toLocaleLowerCase().includes(q);
};
const byName = (a: DocumentTemplate, b: DocumentTemplate) => compareNames(a.name, b.name);

/** The one chip beside a template's name: what is wrong with it first, then that it is not what documents are made from. */
export const TemplateMark: React.FC<{ template: DocumentTemplate }> = ({ template }) => {
  const t = useTranslations("documentTemplates.list");
  const mark = templateMark(template);
  if (mark === "problems") {
    return (
      <span className="inline-flex h-[22px] shrink-0 items-center gap-1 rounded-pill bg-status-pending-bg px-2 text-hint font-medium text-status-pending-text">
        <Icon icon={Alert02Icon} size="sm" className="size-3.5 text-status-pending-icon" />
        {t("problems", { count: template.problems.length })}
      </span>
    );
  }
  if (mark === "draft") {
    return (
      <span className="inline-flex h-[22px] shrink-0 items-center gap-1 rounded-pill border border-dashed border-strong bg-card px-2 text-hint font-medium text-secondary">
        <Icon icon={PencilEdit02Icon} size="sm" className="size-3.5" />
        {template.blanks > 0 ? t("draftBlanks", { count: template.blanks }) : t("draft")}
      </span>
    );
  }
  if (mark === "changed") return <Badge className="h-[22px] rounded-pill">{t("changed")}</Badge>;
  return null;
};

/** One way to make a template of one's own. */
const Way: React.FC<{ icon: IconSvgElement; title: string; hint: string; busy?: boolean; onClick: () => void }> = ({ icon, title, hint, busy, onClick }) => (
  <button
    type="button"
    disabled={busy}
    onClick={onClick}
    className="flex items-center gap-3 rounded-panel border border-divider bg-card p-4 text-left outline-none hover:border-strong focus-visible:shadow-focus"
  >
    <span className="flex size-10 shrink-0 items-center justify-center rounded-pill bg-accent-subtle text-accent-text">
      <Icon icon={icon} />
    </span>
    <span className="min-w-0">
      <span className="block text-body font-semibold text-primary">{title}</span>
      <span className="block text-label font-normal text-secondary">{hint}</span>
    </span>
  </button>
);

export const DocumentTemplatesContainer: React.FC = () => {
  const t = useTranslations("documentTemplates");
  const tCommon = useTranslations("common");
  const router = useRouter();
  const dates = useShortDates();
  const invalidate = useInvalidateTemplates();
  const whoSigns = useWhoSigns();
  const [query, setQuery] = React.useState("");
  const [showingArchived, setShowingArchived] = useArchivedView();
  const [creating, setCreating] = React.useState(false);
  const [adding, setAdding] = React.useState<{ description: string; failed: boolean } | null>(null);
  const [importing, setImporting] = React.useState(false);
  const assistantShown = useAssistantShown();
  const { store, setActiveChatId, setOpen: openAssistant } = useAssistant();
  const imports = useTemplateImports();
  const live = useDocumentTemplates();
  const archived = useDocumentTemplates(true);
  const categories = useDocumentCategories();

  const categoryName = (id: string | null) => categories.data?.find((c) => c.id === id)?.name ?? "";

  // The editor sends the person back here when the draft did not work out.
  React.useEffect(() => {
    const description = takeFailedDescription();
    if (description) setAdding({ description, failed: true });
  }, []);

  const newName = () => {
    const names = [...(live.data ?? []), ...(archived.data ?? [])].map((one) => one.name);
    return freeTemplateName(names, t("newName"), (number) => t("newNameNumbered", { number }));
  };

  const draft = async (description: string, files: AttachedFile[]): Promise<string | null> => {
    const read = files.flatMap((file) => (file.text ? [{ name: file.name, text: file.text }] : []));
    let result: Awaited<ReturnType<typeof draftTemplateWithAiAction>>;
    try {
      result = await draftTemplateWithAiAction({ description, name: newName(), files: read });
    } catch {
      return t("addWindow.failed");
    }
    if (result.status !== ActionStatus.SUCCESS || !result.data) return result.errorMessage ?? messageForError(result);
    if (result.data.kind === "refused") return messageForCode(result.data.code, undefined, result.data.params);
    if (result.data.kind === "failed") return t("addWindow.failed");
    const { id, conversationId } = result.data;
    const chat = store?.create("settings") ?? null;
    let said: string | null = null;
    if (store && chat) {
      store.append(chat.id, { role: "me", text: description });
      said = store.append(chat.id, { role: "noddo", question: description, blocks: [{ kind: "text", text: t("writing.chat") }] }).id;
      store.link(chat.id, conversationId);
      setActiveChatId(chat.id);
    }
    keepWriting(id, { description, chatId: chat?.id ?? null, messageId: said });
    openAssistant(true);
    void invalidate();
    router.push(templateHref(id));
    return null;
  };

  const retry = async (id: string) => {
    try {
      const result = await retryImportAction(id);
      if (result.status !== ActionStatus.SUCCESS) showActionError(result);
      void imports.refetch();
    } catch (error) {
      showError(error);
    }
  };

  const fromScratch = async () => {
    setCreating(true);
    try {
      const result = await createTemplateAction({ name: newName() });
      if (result.status !== ActionStatus.SUCCESS || !result.data) return showActionError(result);
      void invalidate();
      router.push(templateHref(result.data.id));
    } finally {
      setCreating(false);
    }
  };

  const unarchive = useUnarchiveWithUndo({ kind: "DOCUMENT_TEMPLATE_UNARCHIVE", resource: "documents/templates", invalidate });

  const add = (
    <Button type="button" glyph="add" onClick={() => setAdding({ description: "", failed: false })}>
      {t("add")}
    </Button>
  );
  const windows = (
    <>
      {adding && (
        <AddTemplateWindow
          {...adding}
          creating={creating}
          onDraft={draft}
          onImport={() => {
            setAdding(null);
            setImporting(true);
          }}
          onScratch={() => void fromScratch()}
          onClose={() => setAdding(null)}
        />
      )}
      {importing && <ImportWindow onClose={() => setImporting(false)} />}
    </>
  );

  const failed = showingArchived ? archived : live;
  if (failed.error && !failed.data) {
    return (
      <SettingsPage title={t("title")} action={add}>
        <SettingsSheet className="max-w-[1100px]">
          <ErrorState error={failed.error} title={t("list.error")} message={t("list.errorHint")} onRetry={() => void failed.refetch()} />
        </SettingsSheet>
        {windows}
      </SettingsPage>
    );
  }

  // One on its way back is already in use, which the server has not moved it to yet.
  const gone = (archived.data ?? []).filter((one) => !unarchive.back.has(one.id));
  const inUse = [...(live.data ?? []), ...(archived.data ?? []).filter((one) => unarchive.back.has(one.id) && !live.data?.some((other) => other.id === one.id))];
  const archivedCount = gone.length;
  const open = imports.data ?? [];
  if (live.data && inUse.length === 0 && archivedCount === 0 && archived.data && open.length === 0) {
    return (
      <SettingsPage title={t("title")}>
        <SettingsSheet className="max-w-[1100px] px-[34px] pt-8 pb-[34px]">
          <div className="flex flex-col items-center text-center">
            <Illustration scene="templates" size="m" />
            <h2 className="mt-2.5 text-section-title text-primary">{t("empty.title")}</h2>
            <p className="mt-1 text-body text-secondary">{t("empty.hint")}</p>
          </div>
          <div className="mt-7 grid grid-cols-3 gap-3 max-lg:grid-cols-1">
            {assistantShown && (
              <Way icon={AiMagicIcon} title={t("make.draft")} hint={t("make.draftHint")} onClick={() => setAdding({ description: "", failed: false })} />
            )}
            <Way icon={Upload04Icon} title={t("make.import")} hint={t("make.importHint")} onClick={() => setImporting(true)} />
            <Way icon={FileAddIcon} title={t("make.scratch")} hint={t("make.scratchHint")} busy={creating} onClick={() => void fromScratch()} />
          </div>
        </SettingsSheet>
        {windows}
      </SettingsPage>
    );
  }

  const shown = (showingArchived ? gone : inUse).filter(matches(query)).sort(byName);
  const q = query.trim().toLocaleLowerCase();
  const reading = showingArchived ? [] : open.filter((one) => !q || one.fileName.toLocaleLowerCase().includes(q));
  const rows: ({ name: string } & ({ template: DocumentTemplate } | { read: TemplateImport }))[] = [
    ...shown.map((template) => ({ name: template.name, template })),
    ...reading.map((read) => ({ name: importedName(read.fileName), read })),
  ].sort((a, b) => compareNames(a.name, b.name));
  const nothing = query.trim() !== "" && rows.length === 0;
  const columns = showingArchived
    ? [
        { label: t("list.name"), width: "minmax(0,2fr)" },
        { label: t("list.category"), width: "minmax(0,1fr)" },
        { label: t("list.archivedBy"), width: "minmax(0,1.9fr)" },
        { label: t("list.archivedAt"), width: "minmax(0,1.1fr)" },
      ]
    : [
        { label: t("list.name"), width: "minmax(0,2.07fr)" },
        { label: t("list.category"), width: "minmax(0,1fr)" },
        { label: t("list.whoSigns"), width: "minmax(0,1.93fr)" },
        { label: t("list.published"), width: "minmax(0,1fr)" },
      ];

  return (
    <SettingsPage title={t("title")} action={add}>
      <SettingsList
        find={t("find")}
        query={query}
        onQuery={setQuery}
        tools={<ArchivedToggle count={archived.data && archivedCount} showingArchived={showingArchived} onChange={setShowingArchived} />}
        columns={columns}
        loading={showingArchived ? archived.isLoading : live.isLoading}
        endWidth={showingArchived ? "96px" : undefined}
        nothingFound={nothing}
        empty={!showingArchived && archivedCount > 0 && inUse.length === 0 && open.length === 0
          ? (
              <div className="border-t border-divider py-12">
                <EmptyState scene="documents" title={t("list.allArchivedTitle")} description={tCommon("emptyState.allArchived")} />
              </div>
            )
          : !showingArchived && archived.isError && !archived.data && live.data && inUse.length === 0 && open.length === 0
            ? (
                <div className="border-t border-divider py-12">
                  <EmptyState scene="documents" title={t("list.allArchivedTitle")} description="" />
                </div>
              )
            : undefined}
        nothingTitle={t("list.notFound")}
        nothingHint={t("list.notFoundHint")}
      >
        {rows.map((row) => {
          if ("read" in row) return <ImportRow key={row.read.id} name={row.name} read={row.read} onRetry={() => void retry(row.read.id)} />;
          const { template } = row;
          return showingArchived ? (
            <SettingsRow
              key={template.id}
              href={templateHref(template.id)}
              title={template.name}
              end={
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  aria-label={t("list.unarchiveNamed", { name: template.name })}
                  disabled={unarchive.busy}
                  onClick={() => void unarchive.start(template)}
                >
                  {t("list.unarchive")}
                </Button>
              }
            >
              <SettingsCell>{categoryName(template.categoryId)}</SettingsCell>
              <SettingsCell>
                {template.archivedByName && (
                  <span className="flex items-center gap-2">
                    <PersonAvatar name={template.archivedByName} size={24} />
                    <span className="truncate">{template.archivedByName}</span>
                  </span>
                )}
              </SettingsCell>
              <SettingsCell>{dates.date(template.archivedAt)}</SettingsCell>
            </SettingsRow>
          ) : (
            <LiveRow key={template.id} template={template} category={categoryName(template.categoryId)} who={whoSigns(template)} published={template.published ? dates.date(template.published.at) : ""} />
          );
        })}
      </SettingsList>
      {windows}
    </SettingsPage>
  );
};

/** A document on its way to being a template, in the place its template will have. */
const ImportRow: React.FC<{ name: string; read: TemplateImport; onRetry: () => void }> = ({ name, read, onRetry }) => {
  const t = useTranslations("documentTemplates.list");
  const none = <span className="text-tertiary">—</span>;
  return (
    <SettingsRow>
      <SettingsCell>
        <span className="flex min-w-0 items-center gap-2.5">
          <span className="truncate text-record font-semibold text-primary">{name}</span>
          {read.status === "FAILED" ? (
            <>
              <span className="inline-flex h-[22px] shrink-0 items-center gap-1 rounded-pill bg-status-declined-bg px-2 text-hint font-medium text-status-declined-text">
                <Icon icon={Alert02Icon} size="sm" className="size-3.5 text-status-declined-fill" />
                {t("notRead")}
              </span>
              <button type="button" onClick={onRetry} className="shrink-0 text-label text-accent-text outline-none hover:underline focus-visible:shadow-focus">
                {t("tryAgain")}
              </button>
            </>
          ) : (
            <span role="status" className="flex shrink-0 items-center gap-2 text-label font-normal text-secondary">
              <span aria-hidden className="h-1 w-[72px] shrink-0 overflow-hidden rounded-glyph bg-mist">
                <span className="template-reading block h-full w-1/2 rounded-glyph bg-accent" />
              </span>
              {t("reading")}
            </span>
          )}
        </span>
      </SettingsCell>
      <SettingsCell>{none}</SettingsCell>
      <SettingsCell>{none}</SettingsCell>
      <SettingsCell>{none}</SettingsCell>
    </SettingsRow>
  );
};

const LiveRow: React.FC<{ template: DocumentTemplate; category: string; who: { text: string; quiet: boolean }; published: string }> = ({
  template,
  category,
  who,
  published,
}) => (
  <SettingsRow href={templateHref(template.id)} title={template.name} mark={<TemplateMark template={template} />}>
    <SettingsCell>{category}</SettingsCell>
    <SettingsCell>
      <span className={who.quiet ? "text-tertiary" : undefined}>{who.text}</span>
    </SettingsCell>
    <SettingsCell>{published || <span className="text-tertiary">—</span>}</SettingsCell>
  </SettingsRow>
);
