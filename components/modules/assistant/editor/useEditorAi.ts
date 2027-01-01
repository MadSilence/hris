"use client";

import * as React from "react";
import type { EditorReply } from "@/api/modules/assistant/editorDraft";
import { errorCodes } from "@/lib/errors/codes";
import { messageForCode } from "@/lib/errors/errorMessages";
import { useChatEcho } from "../state/useChatEcho";

/** What the window shows for one prompt. */
export type EditorAiReply =
  /** There is no assistant here. */
  | { kind: "notConnected" }
  | { kind: "error" }
  /** `changed`: what the answer changed in the editor, in a line of its own. */
  | { kind: "draft" | "cantDo"; message: string; changed?: string | null };

export type EditorAiTurn = { id: number; prompt: string; reply: EditorAiReply | null; canUndo: boolean };

type Drafted = { outcome: string; message: string };
type Asked<T> = { id: number; prompt: string; reply: EditorAiReply | null; change: { before: T; after: T } | null; undone: boolean };

/**
 * An editor's noddo AI: a draft lands in the editor at once, unsaved, and can be undone while nothing was changed after
 * it — so taking an answer back never costs other work. A refusal is said in its own words, the editor untouched.
 */
export const useEditorAi = <D extends Drafted, T>(editor: {
  /** What the editor holds now. */
  state: T;
  same: (a: T, b: T) => boolean;
  put: (state: T) => void;
  request: (prompt: string, state: T, conversationId: string | null) => Promise<EditorReply<D>>;
  /** What the editor holds with the draft in it; null when the draft changes nothing. */
  landed: (draft: D, before: T) => { state: T; changed?: string } | null;
  /** The chat the editor was opened from: the conversation goes on there. */
  fromChat?: string | null;
  /** Asked by itself, once the editor is ready. */
  firstPrompt?: string | null;
  ready?: boolean;
}) => {
  const { state, same, fromChat, firstPrompt, ready = true } = editor;
  const [value, setValue] = React.useState("");
  const [asked, setAsked] = React.useState<Asked<T>[]>([]);
  const [busy, setBusy] = React.useState(false);
  // An answer arrives renders later: it lands on what the editor holds then.
  const latest = React.useRef(editor);
  latest.current = editor;
  const asking = React.useRef(false);
  const lastId = React.useRef(0);
  const conversation = React.useRef<string | null>(fromChat ?? null);
  const { earlier, echo } = useChatEcho(fromChat);

  const ask = React.useCallback(
    async (prompt: string) => {
      if (asking.current) return;
      asking.current = true;
      const id = ++lastId.current;
      const answered = (patch: Partial<Asked<T>>) => setAsked((turns) => turns.map((turn) => (turn.id === id ? { ...turn, ...patch } : turn)));
      setAsked((turns) => [...turns, { id, prompt, reply: null, change: null, undone: false }]);
      setValue("");
      setBusy(true);
      try {
        const answer = await latest.current.request(prompt, latest.current.state, conversation.current);
        if (answer.kind === "failed") return answered({ reply: { kind: "error" } });
        if (answer.kind === "refused") {
          if (answer.code === errorCodes.assistant.UNAVAILABLE) return answered({ reply: { kind: "notConnected" } });
          const message = messageForCode(answer.code, undefined, answer.params);
          answered({ reply: { kind: "cantDo", message } });
          return echo(prompt, message);
        }
        conversation.current = answer.conversationId;
        const { draft } = answer;
        const before = latest.current.state;
        const change = latest.current.landed(draft, before);
        if (change) latest.current.put(change.state);
        answered({
          reply: { kind: draft.outcome === "draft" ? "draft" : "cantDo", message: draft.message, changed: change?.changed ?? null },
          change: change && { before, after: change.state },
        });
        echo(prompt, draft.message);
      } catch {
        answered({ reply: { kind: "error" } });
      } finally {
        asking.current = false;
        setBusy(false);
      }
    },
    [echo],
  );

  const undo = (id: number) => {
    const turn = asked.find((t) => t.id === id);
    if (!turn?.change || turn.undone || !same(state, turn.change.after)) return;
    editor.put(turn.change.before);
    setAsked((turns) => turns.map((t) => (t.id === id ? { ...t, undone: true } : t)));
  };

  const askedFirst = React.useRef(false);
  React.useEffect(() => {
    if (!firstPrompt || !ready || askedFirst.current) return;
    askedFirst.current = true;
    void ask(firstPrompt);
  }, [firstPrompt, ready, ask]);

  const turns: EditorAiTurn[] = asked.map(({ id, prompt, reply, change, undone }) => ({
    id,
    prompt,
    reply,
    canUndo: change !== null && !undone && same(state, change.after),
  }));
  return { value, setValue, turns, busy, ask, undo, earlier, fromChat: Boolean(fromChat) };
};

export type EditorAi = ReturnType<typeof useEditorAi>;
