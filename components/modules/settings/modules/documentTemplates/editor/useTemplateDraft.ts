"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ActionStatus } from "@/components/models/ActionStatus";
import { parseDoc } from "@/models/hub";
import { showActionError, showError } from "@/lib/errors/errorToast";
import { savingKeys } from "@/lib/editorRead";
import { isSavedElsewhere } from "@/lib/errors/savedElsewhere";
import { saveOnItsWay } from "@/lib/feedback/savesOnTheirWay";
import type { ActionResult } from "@/lib/errors/withActionError";
import type { DocumentTemplate, TemplatePatch, TemplateSigner } from "@/models/documentTemplates";
import { saveTemplateDraftAction, updateTemplateAction } from "../actions";
import { documentTemplateKeys } from "../hooks";
import { placedSigners, signersInText } from "./templateText";

const AUTOSAVE_MS = 800;
const RETRY_MS = 5000;

type Change = Omit<TemplatePatch, "version" | "signers">;

const shape = (signers: TemplateSigner[]) => JSON.stringify(signers.map((s) => [s.key, s.kind, s.userId, s.order, s.label]));

/**
 * The draft being written and its saving. Everything goes to the server one request at a time, each with the version
 * the one before it answered; the text is sent a moment after the typing stops, a setting at once.
 */
export const useTemplateDraft = (loaded: DocumentTemplate) => {
  const queryClient = useQueryClient();
  const [server, setServer] = React.useState(loaded);
  const [text, setText] = React.useState<string | null>(null);
  const [savedText, setSavedText] = React.useState<string | null>(null);
  // Whoever ever signed here: a place taken out hides its signer, and Undo finds them again.
  const [known, setKnown] = React.useState(loaded.signers);
  const [names, setNames] = React.useState(loaded.signerNames);
  const [overlay, setOverlay] = React.useState<Change>({});
  const [busy, setBusy] = React.useState(0);
  const [failures, setFailures] = React.useState(0);
  const [conflict, setConflict] = React.useState(false);
  const [generation, setGeneration] = React.useState(0);

  const signers = React.useMemo(() => (text === null ? known : signersInText(known, placedSigners(parseDoc(text)))), [known, text]);
  const [savedSigners, setSavedSigners] = React.useState<string | null>(null);

  const versionRef = React.useRef(loaded.version);
  const queue = React.useRef<Promise<unknown>>(Promise.resolve());
  const sending = React.useRef(0);
  const now = React.useRef({ text, savedText, signers, savedSigners, conflict });
  now.current = { ...now.current, text, signers, conflict };

  const take = React.useCallback(
    (next: DocumentTemplate) => {
      versionRef.current = next.version;
      setServer(next);
      setNames((held) => ({ ...held, ...next.signerNames }));
      queryClient.setQueryData(documentTemplateKeys.one(next.id), next);
      void queryClient.invalidateQueries({ queryKey: documentTemplateKeys.list });
    },
    [queryClient],
  );

  const enqueue = React.useCallback(<T,>(work: () => Promise<T>): Promise<T> => {
    setBusy((n) => n + 1);
    sending.current += 1;
    const run = queue.current.then(work).finally(() => {
      sending.current -= 1;
      setBusy((n) => n - 1);
    });
    queue.current = run.catch(() => undefined);
    return run;
  }, []);

  /** The text as the editor first reads it: what is typed is compared with this, not with the stored string. */
  const onOpened = React.useCallback((body: string) => {
    now.current.text = body;
    now.current.savedText = body;
    setText(body);
    setSavedText(body);
  }, []);

  React.useEffect(() => {
    if (text === null || savedSigners !== null) return;
    now.current.savedSigners = shape(signers);
    setSavedSigners(shape(signers));
  }, [text, signers, savedSigners]);

  const dirty = text !== null && savedSigners !== null && (text !== savedText || shape(signers) !== savedSigners);

  /** Sends what is not on the server yet; the template as the server then holds it, or null when it refused. */
  const saveNow = React.useCallback(
    (): Promise<DocumentTemplate | null> =>
      enqueue(async () => {
        const { text: body, signers: who, savedText: before, savedSigners: whoBefore, conflict: lost } = now.current;
        if (lost) return null;
        const whoNow = shape(who);
        if (body === null || (body === before && whoNow === whoBefore)) {
          return queryClient.getQueryData<DocumentTemplate>(documentTemplateKeys.one(loaded.id)) ?? null;
        }
        let result: ActionResult<DocumentTemplate>;
        try {
          result = await saveTemplateDraftAction({ id: loaded.id, draft: { body, signers: who, version: versionRef.current } });
        } catch {
          setFailures((n) => n + 1);
          return null;
        }
        if (result.status !== ActionStatus.SUCCESS || !result.data) {
          if (isSavedElsewhere(result)) setConflict(true);
          else setFailures((n) => n + 1);
          return null;
        }
        now.current.savedText = body;
        now.current.savedSigners = whoNow;
        setSavedText(body);
        setSavedSigners(whoNow);
        setFailures(0);
        take(result.data);
        return result.data;
      }),
    [enqueue, loaded.id, queryClient, take],
  );

  React.useEffect(() => {
    if (!dirty || conflict) return;
    const timer = window.setTimeout(() => void saveNow(), failures > 0 ? RETRY_MS : AUTOSAVE_MS);
    return () => window.clearTimeout(timer);
  }, [dirty, conflict, failures, text, signers, saveNow]);

  const unsaved = dirty || busy > 0;
  React.useEffect(() => {
    if (!unsaved) return;
    const onBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [unsaved]);

  // Leaving inside the app does not ask: what is typed goes out with the page.
  React.useEffect(
    () => () => {
      const { text: body, savedText: before, signers: who, savedSigners: whoBefore } = now.current;
      const waiting = body !== null && (body !== before || shape(who) !== whoBefore);
      if (!waiting && !sending.current) return;
      void saveOnItsWay(savingKeys.documentTemplate(loaded.id), waiting ? saveNow() : queue.current);
      // Opened again before it arrives, the editor reads the server's copy rather than this old one.
      queryClient.removeQueries({ queryKey: documentTemplateKeys.one(loaded.id), exact: true });
    },
    [saveNow, loaded.id, queryClient],
  );

  /** A setting, shown at once; a refusal puts the old one back. */
  const change = React.useCallback(
    async (next: Change): Promise<boolean> => {
      setOverlay((held) => ({ ...held, ...next }));
      try {
        const result = await enqueue(() => updateTemplateAction({ id: loaded.id, patch: { ...next, version: versionRef.current } }).then((r) => {
          if (r.status === ActionStatus.SUCCESS && r.data) take(r.data);
          return r;
        }));
        if (result.status === ActionStatus.SUCCESS) return true;
        if (isSavedElsewhere(result)) setConflict(true);
        else showActionError(result);
        return false;
      } catch (error) {
        showError(error);
        return false;
      } finally {
        setOverlay((held) => {
          const left = { ...held };
          for (const key of Object.keys(next) as (keyof Change)[]) if (left[key] === next[key]) delete left[key];
          return left;
        });
      }
    },
    [enqueue, loaded.id, take],
  );

  /** The template is gone: nothing typed goes after it. */
  const discard = React.useCallback(() => {
    now.current = { ...now.current, text: null };
    setText(null);
  }, []);

  /** The signers as they now stand, those without a place left as they were. */
  const setSigners = React.useCallback((next: TemplateSigner[]) => {
    setKnown((held) => [...held.filter((s) => !next.some((n) => n.key === s.key)), ...next]);
  }, []);

  /** Another text took the draft's place on the server: the editor opens it anew. */
  const reopen = React.useCallback(
    (next: DocumentTemplate) => {
      take(next);
      setKnown(next.signers);
      setText(null);
      setSavedSigners(null);
      now.current = { ...now.current, text: null, savedText: null, savedSigners: null };
      setGeneration((n) => n + 1);
    },
    [take],
  );

  return {
    server,
    name: overlay.name ?? server.name,
    categoryId: overlay.clearCategory ? null : (overlay.categoryId ?? server.categoryId),
    requiresQes: overlay.requiresQes ?? server.requiresQes,
    envelopeExpiryDays: overlay.envelopeExpiryDays ?? server.envelopeExpiryDays,
    signers,
    setSigners,
    names,
    addName: React.useCallback((id: string, name: string) => setNames((held) => ({ ...held, [id]: name })), []),
    text,
    setText,
    onOpened,
    generation,
    change,
    saveNow,
    take,
    reopen,
    discard,
    conflict,
    saving: conflict || failures > 0 ? ("notSaved" as const) : unsaved ? ("saving" as const) : ("saved" as const),
    /** There is something new documents are not made from yet. */
    ahead: dirty || server.draftAhead,
  };
};

export type TemplateDraftState = ReturnType<typeof useTemplateDraft>;
