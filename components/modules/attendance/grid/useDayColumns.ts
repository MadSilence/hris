"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useAssistant, useAssistantShown } from "@/components/modules/assistant";
import { COLUMN, MIN_COLUMN } from "./DayRow";

export type Fade = "none" | "start" | "end" | "both";

/**
 * One day's width: the period fits the space left beside what is pinned; with the AI panel open the days keep their
 * width and scroll sideways instead, as they do when the space is too narrow to fit them.
 */
export const columnFor = (width: number, days: number, reserved: number, panelOpen: boolean): number => {
  if (panelOpen || days === 0 || width === 0) return COLUMN;
  const fitted = Math.floor((width - reserved) / days);
  return Math.max(MIN_COLUMN, Math.min(fitted, 2 * COLUMN));
};

const fadeOf = (el: HTMLElement): Fade => {
  const start = el.scrollLeft > 1;
  const end = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
  return start && end ? "both" : start ? "start" : end ? "end" : "none";
};

/**
 * The width of a day in a scroll box that shows a period, and which of its edges cut days off — for the fade there.
 * `reserved` is what the box holds beside the days (pinned names and totals, padding).
 */
export const useDayColumns = <T extends HTMLElement>(days: number, reserved: number) => {
  const assistant = useAssistant();
  const assistantShown = useAssistantShown();
  const panelOpen = assistantShown && assistant.open;
  const box = useRef<T | null>(null);
  const [width, setWidth] = useState(0);
  const [fade, setFade] = useState<Fade>("none");

  const measure = useCallback(() => {
    const el = box.current;
    if (!el) return;
    setWidth(el.clientWidth);
    setFade(fadeOf(el));
  }, []);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    if (el.firstElementChild) observer.observe(el.firstElementChild);
    el.addEventListener("scroll", measure, { passive: true });
    return () => {
      observer.disconnect();
      el.removeEventListener("scroll", measure);
    };
  }, [measure]);

  return { box, column: columnFor(width, days, reserved, panelOpen), fade };
};
