"use client";

import * as React from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { useQueryClient } from "@tanstack/react-query";
import { AlertCircleIcon, Cancel01Icon } from "@hugeicons/core-free-icons";
import { InlineAlert } from "@/components/desact/alert";
import { Button } from "@/components/desact/button";
import { Icon } from "@/components/desact/icon";
import { Skeleton } from "@/components/desact/skeleton";
import { ErrorState } from "@/components/feedback/ErrorState";
import { useAppFrame } from "@/components/layout/AppFrame";
import SettingsTrail from "@/components/layout/SettingsTrail";
import { ActionStatus } from "@/components/models/ActionStatus";
import { useArchiveWithUndo, useRestoreAsking } from "@/components/modules/archive";
import { NotFoundError } from "@/components/clients/exceptions";
import { useAssistant, useAssistantPageFacts } from "@/components/modules/assistant";
import { newBlockId, parseDoc } from "@/components/modules/hub/document";
import type { PickedUser } from "@/components/ui/UserPickerField/UserPickerField";
import { saveResponse } from "@/components/ui/ExportDataModal/triggerExportDownload";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { ConfirmActionModal } from "@/components/ui/ConfirmActionModal";
import { useDisplayLocale } from "@/lib/date";
import { messageForError } from "@/lib/errors/errorMessages";
import { showActionError, showError, showSuccess } from "@/lib/errors/errorToast";
import { showUndoToast } from "@/lib/feedback/undoToast";
import type { DocumentTemplate, TemplateImpact, TemplateProblem, TemplateVersion } from "@/models/documentTemplates";
import { deleteTemplateAction, duplicateTemplateAction, publishTemplateAction, restoreTemplateVersionAction, unarchiveTemplateAction } from "../actions";
import {
  documentTemplateKeys,
  useDocumentTemplate,
  useFieldLabel,
  useInvalidateTemplates,
  useTemplateChanges,
  useTemplateFields,
  useTemplateVersions,
  useVersionDates,
} from "../hooks";
import { keepFailedDescription, takeWriting, TEMPLATES_HREF, templateHref } from "../shared";
import { blankAt, blanksOf } from "./blanks";
import { BlanksBlock, useLeftOutWords } from "./BlanksBlock";
import { BlockGrip } from "./BlockGrip";
import { ChangeBoxes, useWaitingChanges } from "./ChangeBoxes";
import { TemplateChanges } from "./changes";
import { EditorHeader } from "./EditorHeader";
import { fitPage } from "./fitPage";
import { OldVersionText, VersionBar } from "./OldVersion";
import { Paper } from "./Paper";
import { PreviewWindow } from "./PreviewWindow";
import { flowsOf, LeaveWindow, PublishWindow } from "./questionWindows";
import { InsertBlock, SideBlock, type SideTab } from "./SideBlock";
import { SettingsBlock } from "./SettingsBlock";
import type { SignerChoice } from "./SignerPicker";
import { slashChoices, slashFields, type SlashChoice, type SlashFieldsBridge } from "./slashFields";
import { SlashList } from "./SlashList";
import { firstPlace, insertInline, insertSignature } from "./textCommands";
import { TextFactsContext, type TextFacts } from "./TextContext";
import { MAX_SIGNERS, FILL_IN, FIELD, SIGNATURE, TO_WRITE, closeUp, nextStep, suggestedSigner, toWriteIn, usedFields } from "./templateText";
import { TextTools } from "./TextTools";
import { TextWindow } from "./textWindows";
import { usePreviewPerson } from "./usePreviewPerson";
import { useRoom } from "./useRoom";
import { useTemplateDraft } from "./useTemplateDraft";
import { useTemplateText } from "./useTemplateText";
import { VersionsBlock } from "./VersionsBlock";
import { WritingTemplate } from "./WritingTemplate";
import { inSentence } from "@/lib/inSentence";

const FRAME = "flex h-full min-h-0 flex-col px-(--page-padding-narrow) pt-6 xl:px-(--page-padding)";
const WELL = "mt-6 flex min-h-0 flex-1 gap-6 overflow-hidden rounded-t-record bg-canvas px-6";

const REFUSED = {
  FIELD_GONE: "fieldGone",
  SIGNER_NOT_CHOSEN: "signerNotChosen",
  SIGNER_NO_PLACE: "signerNoPlace",
  SIGNER_SIGNS_TWICE: "signerTwice",
  NOBODY_SIGNS_HERE: "signerNotChosen",
  FILL_IN_NO_NAME: "fillInNoName",
  FILL_IN_NO_SIGNER: "fillInNoSigner",
  FILL_IN_FIELD_GONE: "fillInFieldGone",
  WORD_TO_WRITE: "wordToWrite",
} as const satisfies Record<TemplateProblem["kind"], string>;

export const DocumentTemplateEditor: React.FC<{ id: string }> = ({ id }) => {
  useAppFrame("full");
  const t = useTranslations("documentTemplates");
  const template = useDocumentTemplate(id);
  const router = useRouter();
  const locale = useDisplayLocale();
  const { store } = useAssistant();
  const writing = template.data?.writing ?? false;
  const gone = template.error instanceof NotFoundError;
  const done = template.data && !writing && !gone ? template.data : null;

  // The draft came out, or it did not: the chat it was asked in says so, and a failed one gives the words back.
  React.useEffect(() => {
    if (!gone && !done) return;
    const asked = takeWriting(id);
    if (!asked && !(gone && writing)) return;
    let text = t("writing.failed");
    if (done) {
      const words = toWriteIn(parseDoc(done.draftBody));
      const what = new Intl.ListFormat(locale, { type: "conjunction" }).format(words.map((w) => inSentence(w, locale)));
      text = t("writing.done", { count: words.length, what });
    }
    if (asked?.chatId && store) {
      if (asked.messageId) store.removeMessage(asked.chatId, asked.messageId);
      store.append(asked.chatId, { role: "noddo", question: asked.description, blocks: [{ kind: "text", text }] });
    }
    if (!gone) return;
    if (asked) keepFailedDescription(asked.description);
    router.replace(TEMPLATES_HREF);
  }, [gone, done, writing, id, locale, router, store, t]);

  if (!template.data) {
    return (
      <div className={FRAME}>
        <SettingsTrail steps={[{ label: t("title"), href: TEMPLATES_HREF }]} />
        {template.error ? (
          <div className={WELL}>
            <div className="m-auto">
              <ErrorState error={template.error} title={t("error.title")} message={t("error.hint")} onRetry={() => void template.refetch()} />
            </div>
          </div>
        ) : (
          <EditorSkeleton />
        )}
      </div>
    );
  }
  if (writing) {
    return (
      <div className={FRAME}>
        <WritingTemplate template={template.data} well={WELL} />
      </div>
    );
  }
  return <OpenTemplate key={id} loaded={template.data} />;
};

/** What of an imported file was left out is said once: after that the person has seen it. */
const SEEN = "noddo.templateLeftOut.";
const wasSeen = (id: string) => {
  try {
    return window.localStorage.getItem(SEEN + id) !== null;
  } catch {
    return false;
  }
};
const markSeen = (id: string) => {
  try {
    window.localStorage.setItem(SEEN + id, "1");
  } catch {
    // Said again next time.
  }
};

const EditorSkeleton = () => (
  <>
    <div aria-busy="true" className="mt-1.5 flex h-10 items-center justify-between">
      <Skeleton className="h-8 w-72" />
      <Skeleton className="h-9 w-56" />
    </div>
    <div className={WELL}>
      <div className="mx-auto flex w-full max-w-[794px] flex-col gap-5 pt-5">
        <Skeleton className="h-12 w-full rounded-tint" />
        <div className="flex flex-1 flex-col gap-4 rounded-control bg-card px-[76px] py-[52px]">
          <Skeleton className="h-6 w-28" />
          <Skeleton className="mt-6 h-8 w-64" />
          {["w-full", "w-11/12", "w-full", "w-3/4", "w-10/12"].map((width, i) => (
            <Skeleton key={i} className={`h-4 ${width}`} />
          ))}
        </div>
      </div>
      <Skeleton className="mt-5 h-[520px] w-[348px] shrink-0 rounded-panel max-xl:hidden" />
    </div>
  </>
);

/** What is open over the screen. */
type Window = "preview" | "publish" | "archive" | "delete" | { use: TemplateVersion } | null;

const OpenTemplate: React.FC<{ loaded: DocumentTemplate }> = ({ loaded }) => {
  const t = useTranslations("documentTemplates");
  const { id } = loaded;
  const router = useRouter();
  const queryClient = useQueryClient();
  const { internalApiClient } = useAppDataContext();
  const { userId, user } = useCurrentUser();
  const { open: assistantOpen } = useAssistant();
  const invalidate = useInvalidateTemplates();
  const label = useFieldLabel();
  const draft = useTemplateDraft(loaded);
  const { server, signers } = draft;
  const readOnly = server.archivedAt !== null;

  const [window_, setWindow] = React.useState<Window>(null);
  const [busy, setBusy] = React.useState<"publish" | "preview" | null>(null);
  const [tab, setTab] = React.useState<SideTab>("insert");
  const [sideOpen, setSideOpen] = React.useState(false);
  const [openAt, setOpenAt] = React.useState<number | null>(null);
  const [refused, setRefused] = React.useState(false);
  const [old, setOld] = React.useState<TemplateVersion | null>(null);

  const me: PickedUser | null = userId ? { id: userId, firstName: user?.firstName, lastName: user?.lastName, email: user?.email } : null;
  const [person, setPerson] = usePreviewPerson(me);
  const fields = useTemplateFields(person?.id ?? null);
  const known = React.useMemo(() => fields.data ?? [], [fields.data]);

  // ── the "/" list ──
  const [slash, setSlash] = React.useState<{ items: SlashChoice[]; rect: DOMRect | null; command: (item: SlashChoice) => void } | null>(null);
  const [slashAt, setSlashAt] = React.useState(0);
  const bridge = React.useRef<SlashFieldsBridge | null>(null);
  const [slashExtension] = React.useState(() => slashFields(bridge));

  const editor = useTemplateText({
    body: server.draftBody,
    openKey: `${draft.generation}:${readOnly}`,
    editable: !readOnly,
    extra: [slashExtension, TemplateChanges],
    onOpened: draft.onOpened,
    onText: draft.setText,
  });

  // Until somebody puts a cursor in the text, "at the cursor" means its end.
  const touched = React.useRef(false);
  React.useEffect(() => {
    if (!editor) return;
    touched.current = false;
    const onFocus = () => {
      touched.current = true;
    };
    const onTransaction = ({ transaction }: { transaction: { docChanged: boolean; mapping: { mapResult: (pos: number) => { pos: number; deleted: boolean } } } }) => {
      if (!transaction.docChanged) return;
      setOpenAt((at) => {
        if (at === null) return null;
        const next = transaction.mapping.mapResult(at);
        // Changing a chip replaces it where it stands, which reads as deleted.
        const type = editor.state.doc.nodeAt(next.pos)?.type.name;
        return type === FIELD || type === FILL_IN || type === SIGNATURE || type === TO_WRITE ? next.pos : null;
      });
    };
    editor.on("focus", onFocus);
    editor.on("transaction", onTransaction);
    return () => {
      editor.off("focus", onFocus);
      editor.off("transaction", onTransaction);
    };
  }, [editor]);

  const scrollTo = (at: number) =>
    requestAnimationFrame(() => {
      const dom = editor && !editor.isDestroyed ? editor.view.nodeDOM(at) : null;
      if (dom instanceof HTMLElement) dom.scrollIntoView({ block: "center" });
    });
  const show = (at: number) => {
    scrollTo(at);
    // The window measures the place it points at, so it opens once the text has moved there.
    window.setTimeout(() => setOpenAt(at), 60);
  };

  useAssistantPageFacts({ name: draft.name, templateId: readOnly ? null : id });
  const waiting = useWaitingChanges(id, editor);
  const [unanswered, setUnanswered] = React.useState(false);
  if (unanswered && waiting.changes.length === 0) setUnanswered(false);

  const blanks = React.useMemo(() => (readOnly ? [] : blanksOf(draft.text ?? server.draftBody)), [readOnly, draft.text, server.draftBody]);
  const [blank, setBlank] = React.useState<string | null>(null);
  const pickBlank = React.useCallback((next: string) => setBlank(next), []);
  const showBlank = (next: string) => {
    setBlank(next);
    const at = editor && blankAt(editor, next);
    if (at !== null && at !== undefined) scrollTo(at);
  };
  const leftOutWords = useLeftOutWords()(server.leftOut);
  const [seen, setSeen] = React.useState(() => wasSeen(id));
  const see = () => {
    markSeen(id);
    setSeen(true);
  };

  const addField = (key: string) => editor && insertInline(editor, { type: FIELD, attrs: { key } }, touched.current);
  /** With nobody signing, the first thing to fill in opens its window, which asks who does. */
  const askWhoFillsIn = () => {
    if (!editor || signers.length > 0) return;
    let at: number | null = null;
    editor.state.doc.descendants((node, pos) => {
      if (at === null && node.type.name === FILL_IN) at = pos;
    });
    if (at !== null) show(at);
  };
  const addFillIn = () => {
    if (!editor) return;
    const fillIn = `f${newBlockId()}`;
    const signer = (signers.find((s) => s.kind === "PERSON") ?? signers[0])?.key ?? null;
    insertInline(editor, { type: FILL_IN, attrs: { id: fillIn, name: null, kind: "text", signer } }, touched.current);
    let at: number | null = null;
    editor.state.doc.descendants((node, pos) => {
      if (node.type.name === FILL_IN && node.attrs.id === fillIn) at = pos;
    });
    if (at !== null) show(at);
  };
  const place = (signer: (typeof signers)[number], everybody: typeof signers, atCursor: boolean, open: boolean) => {
    if (!editor) return;
    draft.setSigners(everybody);
    const at = insertSignature(editor, signer.key, atCursor);
    if (open) show(at);
    else scrollTo(at);
  };
  const addSignature = () => {
    if (signers.length >= MAX_SIGNERS) return showError(new Error(t("signature.most", { count: MAX_SIGNERS })));
    const signer = suggestedSigner(signers, { employee: t("signature.employee"), employer: t("signature.employer") });
    place(signer, [...signers, signer], touched.current, true);
  };
  const signerFor = (choice: SignerChoice, together: number | null) => {
    if (choice.userId) draft.addName(choice.userId, choice.name);
    const base = suggestedSigner(signers, { employee: t("signature.employee"), employer: t("signature.employer") }, together ?? nextStep(signers));
    const signer = {
      ...base,
      kind: choice.kind,
      userId: choice.userId,
      label: choice.kind === "PERSON" ? t("signature.employee") : signers.length === 1 ? t("signature.employer") : null,
    };
    return signer;
  };
  const addSigner = (choice: SignerChoice, together: number | null) => {
    const signer = signerFor(choice, together);
    place(signer, closeUp([...signers, signer]), false, false);
  };
  /** Whoever fills it in signs too: their place goes to the end, and everything to fill in becomes theirs. */
  const addFirstSigner = (choice: SignerChoice) => {
    if (!editor) return;
    const signer = signerFor(choice, null);
    draft.setSigners([signer]);
    insertSignature(editor, signer.key, false);
    editor.commands.command(({ tr }) => {
      tr.doc.descendants((node, pos) => {
        if (node.type.name === FILL_IN) tr.setNodeMarkup(pos, undefined, { ...node.attrs, signer: signer.key });
      });
      return true;
    });
  };
  const removeSigner = (key: string) =>
    editor?.commands.command(({ tr }) => {
      const places: [number, number][] = [];
      tr.doc.descendants((node, pos) => {
        if (node.type.name === SIGNATURE && node.attrs.signer === key) places.push([pos, pos + node.nodeSize]);
      });
      for (const [from, to] of places.reverse()) tr.delete(from, to);
      return places.length > 0;
    });

  const words = React.useMemo(() => known.map((f) => ({ key: f.key, label: label(f.key) })), [known, label]);
  bridge.current = {
    find: (query) => slashChoices(query, words, { signature: t("slash.signature"), fillIn: t("slash.fillIn") }),
    show: (state) => {
      setSlash(state);
      setSlashAt(0);
    },
    keyDown: (event) => {
      if (!slash || slash.items.length === 0) return false;
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        setSlashAt((i) => (i + (event.key === "ArrowDown" ? 1 : -1) + slash.items.length) % slash.items.length);
        return true;
      }
      const item = slash.items[slashAt];
      if ((event.key === "Enter" || event.key === "Tab") && item) {
        slash.command(item);
        return true;
      }
      return false;
    },
    run: (item, e, range) => {
      e.chain().focus().deleteRange(range).run();
      if (item.type === "field") addField(item.key);
      else if (item.type === "signature") addSignature();
      else addFillIn();
    },
  };

  // ── publishing ──
  const refuse = (problems: TemplateProblem[]) => {
    setRefused(true);
    setWindow(null);
    const at = editor && firstPlace(editor.state.doc, problems);
    if (at !== null && at !== undefined) show(at);
  };
  const publish = async (note: string | null): Promise<string | null> => {
    const saved = await draft.saveNow();
    if (!saved) return t("publish.notSaved");
    const result = await publishTemplateAction({ id, note });
    if (result.status !== ActionStatus.SUCCESS || !result.data) return result.errorMessage ?? messageForError(result);
    const first = server.published === null;
    draft.take(result.data);
    void queryClient.invalidateQueries({ queryKey: documentTemplateKeys.versions(id) });
    setRefused(false);
    setWindow(null);
    showSuccess(first ? t("publish.doneFirst", { name: result.data.name }) : t("publish.done"));
    return null;
  };
  const onPublish = async () => {
    if (waiting.changes.length > 0) {
      setOld(null);
      setUnanswered(true);
      requestAnimationFrame(() => waiting.changes[0].box.scrollIntoView({ block: "center" }));
      return;
    }
    setBusy("publish");
    try {
      setOld(null);
      const saved = await draft.saveNow();
      if (!saved) return;
      if (saved.draftProblems.length > 0) return refuse(saved.draftProblems);
      if (saved.published) return setWindow("publish");
      const refusal = await publish(null);
      if (refusal) showError(new Error(refusal));
    } catch (error) {
      showError(error);
    } finally {
      setBusy(null);
    }
  };
  const problems = refused ? server.draftProblems : [];
  if (refused && server.draftProblems.length === 0) setRefused(false);

  // ── the menu ──
  const archive = useArchiveWithUndo("DOCUMENT_TEMPLATE_ARCHIVE", invalidate);
  const leave = async () => {
    if (!(await archive({ id, name: draft.name }))) return;
    router.push(TEMPLATES_HREF);
  };
  const onArchive = async () => {
    try {
      const impact = await queryClient.fetchQuery<TemplateImpact>({
        queryKey: documentTemplateKeys.impact(id),
        queryFn: () => internalApiClient.get<TemplateImpact>(`/documents/templates/${id}/archive-impact`),
      });
      if (flowsOf(impact) > 0) return setWindow("archive");
      await draft.saveNow();
      await leave();
    } catch (error) {
      showError(error);
    }
  };
  const restore = useRestoreAsking({
    resource: "documents/templates",
    restore: async (templateId) => {
      const result = await unarchiveTemplateAction(templateId);
      if (result.status !== ActionStatus.SUCCESS || !result.data) return result;
      draft.reopen(result.data);
      void invalidate();
      const { name } = result.data;
      showUndoToast({ message: t("list.unarchived", { name }), onUndo: () => archive({ id, name }) });
      return result;
    },
  });
  const onDuplicate = async () => {
    await draft.saveNow();
    const result = await duplicateTemplateAction(id);
    if (result.status !== ActionStatus.SUCCESS || !result.data) return showActionError(result);
    void invalidate();
    router.push(templateHref(result.data.id));
  };
  const download = async (version: number | null) => {
    try {
      if (version === null) await draft.saveNow();
      const response = await internalApiClient.fetch(`/documents/templates/${id}/export${version === null ? "" : `?version=${version}`}`);
      await saveResponse(response, `${draft.name}.docx`);
    } catch (error) {
      showError(error);
    }
  };

  // ── versions ──
  const versions = useTemplateVersions(id, tab === "versions" || old !== null);
  const oldChanges = useTemplateChanges(id, old?.number ?? null, server.draftUpdatedAt).data ?? [];
  const when = useVersionDates(versions.data ?? []);
  const takeVersion = async (version: TemplateVersion): Promise<string | null> => {
    await draft.saveNow();
    const result = await restoreTemplateVersionAction({ id, version: version.number });
    if (result.status !== ActionStatus.SUCCESS || !result.data) return result.errorMessage ?? messageForError(result);
    draft.reopen(result.data);
    setOld(null);
    setWindow(null);
    return null;
  };

  // ── how it fits ──
  const area = React.useRef<HTMLDivElement>(null);
  const surface = React.useRef<HTMLDivElement>(null);
  const { width, side, scale } = fitPage(useRoom(area), assistantOpen);

  const used = React.useMemo(() => usedFields(parseDoc(draft.text ?? server.draftBody)), [draft.text, server.draftBody]);
  const facts = React.useMemo<TextFacts>(
    () => ({ fieldKeys: fields.data ? new Set(fields.data.map((f) => f.key)) : null, signers, names: draft.names, openAt, onOpen: setOpenAt, blank, onBlank: pickBlank }),
    [fields.data, signers, draft.names, openAt, blank, pickBlank],
  );
  const samples = React.useMemo(() => Object.fromEntries(known.flatMap((f) => (f.value ? [[f.key, f.value]] : []))), [known]);

  const openTab = (next: SideTab) => {
    setTab(next);
    if (next !== "versions") setOld(null);
  };

  return (
    <div className={FRAME}>
      <EditorHeader
        name={draft.name}
        template={server}
        ahead={draft.ahead}
        saving={draft.saving}
        busy={busy}
        onRename={(name) => draft.change({ name })}
        onPreview={() => {
          setBusy("preview");
          void draft.saveNow().then(
            (saved) => {
              setBusy(null);
              if (saved) setWindow("preview");
            },
            () => setBusy(null),
          );
        }}
        onPublish={() => void onPublish()}
        onDuplicate={() => void onDuplicate()}
        onDownload={() => void download(null)}
        onArchive={() => void onArchive()}
        onDelete={() => setWindow("delete")}
        onUnarchive={() => void restore.start(server)}
        unarchiving={restore.isPending}
      />
      {draft.conflict && (
        <InlineAlert tone="declined" className="mt-3 shrink-0">
          <span className="flex flex-wrap items-center gap-3">
            {t("header.changedElsewhere")}
            <Button type="button" variant="secondary" size="sm" onClick={() => window.location.reload()}>
              {t("header.reload")}
            </Button>
          </span>
        </InlineAlert>
      )}

      <TextFactsContext.Provider value={facts}>
        <div className={WELL}>
          <div ref={area} className="min-w-0 flex-1 overflow-auto [scrollbar-gutter:stable]" onPointerDown={() => sideOpen && setSideOpen(false)}>
            <div className="mx-auto flex w-fit flex-col pb-10" style={{ zoom: scale }}>
              {!readOnly && (
                <div className="sticky top-0 z-10 bg-canvas pt-5 pb-5" style={{ width }}>
                  {old ? (
                    <VersionBar version={old} date={when(old)} differs={oldChanges.length > 0} onUse={() => setWindow({ use: old })} />
                  ) : (
                    editor && <TextTools editor={editor} />
                  )}
                  {leftOutWords && !seen && !old && blanks.length === 0 && server.published === null && (
                    <InlineAlert tone="info" className="mt-3">
                      <span className="flex items-center gap-3">
                        <span className="min-w-0 flex-1">{leftOutWords}</span>
                        <Button type="button" variant="ghost" size="icon-sm" aria-label={t("block.close")} onClick={see}>
                          <Icon icon={Cancel01Icon} size="sm" />
                        </Button>
                      </span>
                    </InlineAlert>
                  )}
                  {(problems.length > 0 || unanswered) && !old && (
                    <div role="alert" className="mt-3 flex min-h-11 items-center gap-2.5 rounded-tint bg-status-declined-bg px-3.5 py-3 text-body text-status-declined-text shadow-bar">
                      <Icon icon={AlertCircleIcon} className="size-[18px] shrink-0" />
                      {unanswered
                        ? t("refused.changeWaiting")
                        : t(`refused.${REFUSED[problems[0].kind]}`, { count: problems.filter((p) => p.kind === "FIELD_GONE").length })}
                    </div>
                  )}
                </div>
              )}
              {readOnly && <div className="h-5" />}
              {old ? (
                <OldVersionText id={id} version={old} stamp={server.draftUpdatedAt} facts={facts} width={width} side={side} />
              ) : (
                <Paper editor={editor} width={width} side={side} surface={surface}>
                  <ChangeBoxes changes={waiting.changes} onAnswer={waiting.answer} />
                  {editor && !readOnly && <BlockGrip editor={editor} surface={surface} />}
                </Paper>
              )}
            </div>
          </div>

          {!readOnly && (
            <div className="flex min-h-0 shrink-0 flex-col py-5">
              {editor && blanks.length > 0 && !old ? (
                <BlanksBlock
                  id={id}
                  editor={editor}
                  blanks={blanks}
                  fields={known}
                  leftOut={server.leftOut}
                  signer={(signers.find((s) => s.kind === "PERSON") ?? signers[0])?.key ?? null}
                  selected={blank}
                  onSelect={showBlank}
                  onDone={() => {
                    see();
                    askWhoFillsIn();
                  }}
                />
              ) : (
              <SideBlock folded={assistantOpen} tab={tab} open={sideOpen} onTab={openTab} onOpen={setSideOpen}>
                {tab === "insert" && <InsertBlock fields={known} onField={addField} onSignature={addSignature} onFillIn={addFillIn} />}
                {tab === "settings" && <SettingsBlock draft={draft} onAdd={addSigner} onRemove={removeSigner} />}
                {tab === "versions" && (
                  <VersionsBlock
                    id={id}
                    live={server.currentVersion}
                    ahead={draft.ahead}
                    opened={old?.number ?? null}
                    onOpen={(version) => {
                      setOpenAt(null);
                      // What differs is told from the saved text.
                      if (version) void draft.saveNow();
                      setOld(version);
                    }}
                    onUse={(version) => setWindow({ use: version })}
                    onDownload={(version) => void download(version.number)}
                  />
                )}
              </SideBlock>
              )}
            </div>
          )}
        </div>
      </TextFactsContext.Provider>

      {editor && !readOnly && !old && openAt !== null && (
        <TextWindow
          editor={editor}
          at={openAt}
          signers={signers}
          names={draft.names}
          fields={known}
          refused={refused}
          onSigners={draft.setSigners}
          onName={draft.addName}
          onFirstSigner={addFirstSigner}
          onClose={() => setOpenAt(null)}
        />
      )}
      {slash?.rect && slash.items.length > 0 && !old && (
        <SlashList items={slash.items} rect={slash.rect} active={slashAt} samples={samples} onHover={setSlashAt} onPick={slash.command} />
      )}

      {window_ === "preview" && (
        <PreviewWindow
          id={id}
          stamp={`${server.version}`}
          person={person}
          onPerson={setPerson}
          fields={known}
          used={used}
          onClose={() => setWindow(null)}
        />
      )}
      {window_ === "publish" && <PublishWindow onPublish={publish} onClose={() => setWindow(null)} />}
      {window_ === "archive" && (
        <LeaveWindow
          kind="archive"
          id={id}
          name={draft.name}
          onClose={() => setWindow(null)}
          onRun={async () => {
            await leave();
            setWindow(null);
            return null;
          }}
        />
      )}
      {window_ === "delete" && (
        <LeaveWindow
          kind="delete"
          id={id}
          name={draft.name}
          onClose={() => setWindow(null)}
          onRun={async () => {
            const result = await deleteTemplateAction(id);
            if (result.status !== ActionStatus.SUCCESS) return result.errorMessage ?? messageForError(result);
            draft.discard();
            router.push(TEMPLATES_HREF);
            showSuccess(t("header.deleted", { name: draft.name }));
            void queryClient.invalidateQueries({ queryKey: documentTemplateKeys.list });
            return null;
          }}
        />
      )}
      {window_ !== null && typeof window_ === "object" && (
        <ConfirmActionModal
          isOpen
          frame="simple"
          title={t("versions.useTitle", { date: when(window_.use) })}
          description={t("versions.useHint")}
          confirmLabel={t("versions.use")}
          onCancelAction={() => setWindow(null)}
          onRunAction={() => takeVersion(window_.use)}
        />
      )}
      {restore.dialog}
    </div>
  );
};
