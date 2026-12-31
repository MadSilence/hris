"use client";

import { createContext, useContext, useEffect, useRef } from "react";

/**
 * A flow step or a process task works on a form in another tab, so the page it came from keeps what is being edited.
 * Edit form opens the place's own copy; New form opens an empty form and, once it is saved, the place picks it.
 */
export type FormPlace = `AUTOMATION:${string}` | `TEMPLATE:${string}`;

/** The flow or template a field belongs to; absent where there is no such place, and Edit form opens the form itself. */
export const FormPlaceContext = createContext<FormPlace | null>(null);

export const useFormPlace = () => useContext(FormPlaceContext);

export const PICK_FOR = "pickFor";
const CHANNEL = "hris.formPicked";

type Picked = { token: string; formId: string };

/** New form in a new tab, carrying the token its first save answers with. */
export const newFormHref = (token: string): string => `/forms/new?${PICK_FOR}=${encodeURIComponent(token)}`;

/** The editor, on creating a form it was asked for: tells the tab that asked. */
export const announceNewForm = (token: string, formId: string) => {
  if (typeof BroadcastChannel === "undefined") return;
  const channel = new BroadcastChannel(CHANNEL);
  channel.postMessage({ token, formId } satisfies Picked);
  channel.close();
};

/** Picks the form a New form tab created for this token. */
export const useNewFormPicked = (token: string, onPicked: (formId: string) => void) => {
  const latest = useRef(onPicked);
  latest.current = onPicked;
  useEffect(() => {
    if (typeof BroadcastChannel === "undefined") return;
    const channel = new BroadcastChannel(CHANNEL);
    channel.onmessage = (event: MessageEvent<Picked>) => {
      if (event.data?.token === token && event.data.formId) latest.current(event.data.formId);
    };
    return () => channel.close();
  }, [token]);
};
