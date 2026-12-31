"use client";

import * as React from "react";
import { useCurrentUser } from "@/components/providers/CurrentUserProvider/CurrentUserProvider";
import { ActionError } from "@/lib/errors/ActionError";
import { isSavedElsewhere } from "@/lib/errors/savedElsewhere";
import { savingKeys } from "@/lib/editorRead";
import { unwrapAction } from "@/lib/errors/unwrapAction";
import { saveOnItsWay } from "@/lib/feedback/savesOnTheirWay";
import { loggedOutWhileWorking, noteLoggedOut } from "@/lib/loggedOut";
import { saveHubPostAction } from "../../actions";
import { isPostDirty, toPostWrite, type PostDraft } from "./postDraft";

export const AUTOSAVE_MS = 1000;
const RETRY_MS = 5000;

type Saved = { id: string | null; version: number | null };

/** What this tab is writing, whoever writes it: the last words may not have reached the server when a session ends. */
type Writing = { userId: string; id: string | null; draft: PostDraft };
const WRITING_KEY = "noddo.hub.writing-post";

const store = (writing: Writing | null) => {
  try {
    if (writing) sessionStorage.setItem(WRITING_KEY, JSON.stringify(writing));
    else sessionStorage.removeItem(WRITING_KEY);
  } catch {
    // No storage: what was saved is in the Drafts tab.
  }
};

const stored = (): Writing | null => {
  try {
    const writing = JSON.parse(sessionStorage.getItem(WRITING_KEY) ?? "null") as Writing | null;
    return writing && typeof writing.userId === "string" && typeof writing.draft?.title === "string" ? writing : null;
  } catch {
    return null;
  }
};

/** The window was closed: nothing of it is to come back. */
export const forgetPostWritten = () => store(null);

/** The post to open again after signing in — only for the same person, and only after a session that ended by itself. */
export const usePostWrittenBeforeLogOut = (): [Writing | null, () => void] => {
  const { userId } = useCurrentUser();
  const [writing, setWriting] = React.useState<Writing | null>(null);
  React.useEffect(() => {
    if (!userId || !loggedOutWhileWorking()) return;
    const found = stored();
    store(null);
    if (found?.userId === userId) setWriting(found);
  }, [userId]);
  return [writing, React.useCallback(() => setWriting(null), [])];
};

/** The server's answer to a session that ended: the action sends the page to the login instead of answering. */
const isSentToLogin = (error: unknown): boolean =>
  typeof (error as { digest?: unknown } | null)?.digest === "string" &&
  (error as { digest: string }).digest.startsWith("NEXT_REDIRECT");

/**
 * A draft that saves itself a moment after the last change, one save at a time, so a new post is made once. Nothing goes
 * without a title. `flush` answers why the words are not on the server, or null when they are.
 */
export const usePostAutosave = ({
  draft,
  enabled,
  startsFrom,
  saved,
}: {
  draft: PostDraft;
  enabled: boolean;
  startsFrom: PostDraft;
  saved: React.RefObject<Saved>;
}) => {
  const { userId } = useCurrentUser();
  const latest = React.useRef(draft);
  latest.current = draft;
  const written = React.useRef(startsFrom);
  const timer = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const inflight = React.useRef<Promise<unknown> | null>(null);
  const stopped = React.useRef<unknown>(null);
  const [takenOver, setTakenOver] = React.useState<unknown>(null);

  const cancelTimer = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
  };

  const flushNow = React.useCallback(async (): Promise<unknown> => {
    cancelTimer();
    while (inflight.current) await inflight.current;
    const now = latest.current;
    if (stopped.current || !now.title.trim() || !isPostDirty(now, written.current)) return stopped.current;
    const save = (async () => {
      try {
        const answer = await saveHubPostAction({ id: saved.current.id, write: toPostWrite(now, saved.current.version) });
        saved.current = unwrapAction(answer);
        written.current = now;
        return null;
      } catch (error) {
        const loggedOut = isSentToLogin(error);
        if (loggedOut) noteLoggedOut();
        // Somebody else saved it since, or the session ended: saving again and again would not change that.
        const elsewhere = error instanceof ActionError && isSavedElsewhere(error);
        if (elsewhere) setTakenOver(error);
        if (loggedOut || elsewhere) stopped.current = error;
        else timer.current = setTimeout(() => void flushRef.current(), RETRY_MS);
        return error;
      } finally {
        inflight.current = null;
      }
    })();
    inflight.current = save;
    // A new post gets its id from its first save: what waits behind that one is noted here.
    if (saved.current.id) void saveOnItsWay(savingKeys.hubPost(saved.current.id), save);
    return save;
  }, [saved]);
  const flush = React.useCallback((): Promise<unknown> => {
    const flushing = flushNow();
    return saved.current.id ? saveOnItsWay(savingKeys.hubPost(saved.current.id), flushing) : flushing;
  }, [flushNow, saved]);
  const flushRef = React.useRef(flush);
  flushRef.current = flush;

  React.useEffect(() => {
    if (!enabled || !isPostDirty(draft, written.current)) return;
    // A log out long before this writing is not what would bring it back.
    loggedOutWhileWorking();
    if (userId) store({ userId, id: saved.current.id, draft });
    cancelTimer();
    timer.current = setTimeout(() => void flush(), AUTOSAVE_MS);
  }, [draft, enabled, flush, saved, userId]);

  React.useEffect(
    () => () => {
      const waiting = timer.current !== null;
      cancelTimer();
      if (waiting) void flush();
    },
    [flush],
  );

  return {
    flush,
    /** The refusal of a draft somebody else saved meanwhile: from then on nothing written here is kept. */
    takenOver,
    /** Before a save of another kind: nothing of the autosave is on its way or about to be. */
    settle: React.useCallback(async () => {
      cancelTimer();
      while (inflight.current) await inflight.current;
      cancelTimer();
    }, []),
    /** The whole form was saved another way. */
    wrote: React.useCallback((draftWritten: PostDraft) => {
      written.current = draftWritten;
    }, []),
  };
};
