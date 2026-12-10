"use client";

import { useEffect, useId } from "react";
import { cn } from "@/lib/cn";

const SCRIPT_SRC = "https://cdn.neetocal.com/javascript/embed.js";

type EmbedOptions = {
  type: "inline";
  id: string;
  organization: string;
  elementSelector: string;
  slug: string;
  /** Required: the embed reads `styles.height` and throws, leaving the box empty, when it is missing. */
  styles: Record<string, string>;
  queryParams?: Record<string, string>;
};

type NeetoCalGlobal = { embed: (options: EmbedOptions) => void; q?: unknown[] };

declare global {
  interface Window {
    neetoCal?: NeetoCalGlobal;
  }
}

/** The embed's own queue: calls made before the script arrives are replayed by it, as its snippet does. */
const ensureScript = () => {
  if (!window.neetoCal) {
    const queue: NeetoCalGlobal = {
      embed: (...args: unknown[]) => {
        (queue.q = queue.q || []).push(args);
      },
    };
    window.neetoCal = queue;
  }
  if (!document.querySelector(`script[src="${SCRIPT_SRC}"]`)) {
    const script = document.createElement("script");
    script.src = SCRIPT_SRC;
    script.async = true;
    document.body.appendChild(script);
  }
};

/** Whether a message from the embed says a booking was made. Its events are not documented, so the words are looked for. */
export const isBookingMessage = (origin: string, data: unknown): boolean => {
  let host: string;
  try {
    host = new URL(origin).hostname;
  } catch {
    return false;
  }
  if (!host.endsWith("neetocal.com")) return false;
  const text = typeof data === "string" ? data : JSON.stringify(data ?? "");
  return /book(ing)?[\s_.:-]*(created|confirmed|scheduled|success)|meeting[\s_.:-]*scheduled|booking_created/i.test(text);
};

/**
 * NeetoCal's inline booking, loaded at run time from its CDN (no package). The scheduling is NeetoCal's — the month,
 * the times, the details step and its errors; `prefillToken` fills the name, email and company without putting them in
 * the address. `onBooked` fires if the embed says it booked; the webhook stays the source of truth.
 */
export function NeetoCalEmbed({
  organization,
  slug,
  prefillToken,
  onBooked,
  label,
  className,
}: {
  organization: string;
  slug: string;
  prefillToken: string | null;
  onBooked?: () => void;
  label: string;
  className?: string;
}) {
  const id = `neetocal-${useId().replace(/[^a-zA-Z0-9_-]/g, "")}`;

  useEffect(() => {
    ensureScript();
    // A second run (a new token, React's double effect) must not stack a second calendar under the first.
    document.getElementById(id)?.replaceChildren();
    window.neetoCal?.embed({
      type: "inline",
      id,
      organization,
      elementSelector: `#${id}`,
      slug,
      styles: { width: "100%", height: "100%" },
      ...(prefillToken ? { queryParams: { prefill_token: prefillToken } } : {}),
    });
  }, [id, organization, slug, prefillToken]);

  useEffect(() => {
    if (!onBooked) return;
    const listen = (event: MessageEvent) => {
      if (isBookingMessage(event.origin, event.data)) onBooked();
    };
    window.addEventListener("message", listen);
    return () => window.removeEventListener("message", listen);
  }, [onBooked]);

  return <div id={id} role="region" aria-label={label} className={cn("overflow-hidden", className)} />;
}
