"use client";

import * as React from "react";
import { standsStill } from "@/lib/motion";

type ListMotionProps = {
  /** The element the rows or cards stand in; each carries `data-row` with its id. */
  list: React.RefObject<HTMLElement | null>;
  /** What the reader looks at: filter, search, sorting, pages loaded. A row gone because of it did not leave the list. */
  view?: string;
};

type Row = { el: HTMLElement; box: DOMRect; cells: number[] };
type Before = { rows: Map<string, Row>; origin: DOMRect; height: number };

const FADE = 150;
const SLIDE = 300;
const TINT = 1500;
const EASE = "cubic-bezier(.2, 0, 0, 1)";
/** More at once is another list, not rows that came or went. */
const MOST = 10;
/** An act shows in the list when its Undo is over at the latest. */
const ACT_LASTS = 8000;
/** How long rows may still arrive for a filter just changed. */
const VIEW_SETTLES = 5000;

const rowsIn = (list: HTMLElement) =>
  [...list.querySelectorAll<HTMLElement>("[data-row]")].map((el) => [el.dataset.row ?? "", el] as const);

const cellsOf = (row: HTMLElement) => (row instanceof HTMLTableRowElement ? [...row.cells] : []);

/** What came and what went, or null when the list was read anew rather than changed. */
export const changeBetween = (before: readonly string[], after: readonly string[]): { came: string[]; went: string[] } | null => {
  if (before.length === 0) return null;
  const had = new Set(before);
  const has = new Set(after);
  const went = before.filter((id) => !has.has(id));
  let came = after.filter((id) => !had.has(id));
  if (went.length > 0) {
    // The next page's first rows move up into the room that was left.
    const last = after.findLastIndex((id) => had.has(id));
    came = came.filter((id) => after.indexOf(id) < last);
    if (came.length > 0) return null;
  }
  if (went.length + came.length === 0 || went.length + came.length > MOST) return null;
  const kept = before.filter((id) => has.has(id));
  if (kept.length === 0) return null;
  const order = after.filter((id) => had.has(id));
  return kept.every((id, i) => order[i] === id) ? { came, went } : null;
};

let actedAt = -Infinity;
if (typeof window !== "undefined") {
  const act = () => {
    actedAt = Date.now();
  };
  window.addEventListener("pointerdown", act, true);
  window.addEventListener("keydown", act, true);
}

const mayMove = () =>
  !standsStill() &&
  // Only what the reader has just done moves; what arrives by itself is simply there.
  Date.now() - actedAt < ACT_LASTS;

/** A copy of a row to fade in its place: a table row loses its columns outside the table, so its cells keep their widths. */
const ghostOf = ({ el, box, cells }: Row): HTMLElement => {
  const ghost = el.cloneNode(true) as HTMLElement;
  cellsOf(ghost).forEach((cell, i) => Object.assign(cell.style, { boxSizing: "border-box", width: `${cells[i]}px`, minWidth: `${cells[i]}px` }));
  ghost.removeAttribute("data-row");
  ghost.removeAttribute("id");
  ghost.querySelectorAll("[id]").forEach((each) => each.removeAttribute("id"));
  ghost.inert = true;
  ghost.setAttribute("aria-hidden", "true");
  Object.assign(ghost.style, {
    position: "absolute", top: "0", left: "0", margin: "0", boxSizing: "border-box",
    width: `${box.width}px`, height: `${box.height}px`, pointerEvents: "none",
  });
  return ghost;
};

/**
 * A row that leaves a list fades and the list closes over it; a row that comes, or comes back with Undo, opens in place
 * and stays tinted for a moment. It draws nothing itself: put it beside the rows. The rows are moved rather than
 * resized, because a table row has no height to animate.
 */
export class ListMotion extends React.Component<ListMotionProps> {
  private viewChangedAt = 0;

  getSnapshotBeforeUpdate(prev: ListMotionProps): Before | null {
    if (prev.view !== this.props.view) this.viewChangedAt = Date.now();
    const list = this.props.list.current;
    if (!list || typeof list.animate !== "function") return null;
    const rows = new Map<string, Row>();
    for (const [id, el] of rowsIn(list)) {
      rows.set(id, { el, box: el.getBoundingClientRect(), cells: cellsOf(el).map((cell) => cell.offsetWidth) });
    }
    return { rows, origin: list.getBoundingClientRect(), height: list.offsetHeight };
  }

  componentDidUpdate(_prev: ListMotionProps, _state: unknown, before: Before | null) {
    const list = this.props.list.current;
    if (!before || !list) return;
    const had = [...before.rows.keys()];
    const now = rowsIn(list);
    const has = now.map(([id]) => id);
    if (had.join() === has.join()) return;
    const forView = Date.now() - this.viewChangedAt < VIEW_SETTLES;
    this.viewChangedAt = 0;
    const change = changeBetween(had, has);
    if (forView || !change || !mayMove()) return;

    const came = new Set(change.came);
    const origin = list.getBoundingClientRect();
    const delay = change.went.length > 0 ? FADE : 0;
    let x = 0;
    let y = 0;
    for (const [id, el] of now) {
      if (came.has(id)) {
        el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: FADE, delay: SLIDE, fill: "backwards" });
        el.animate([{ backgroundColor: "var(--accent-subtle)" }, {}], { duration: TINT, delay: SLIDE + FADE, fill: "backwards" });
        continue;
      }
      const was = before.rows.get(id);
      if (was) {
        const box = el.getBoundingClientRect();
        x = was.box.left - before.origin.left - (box.left - origin.left);
        y = was.box.top - before.origin.top - (box.top - origin.top);
      }
      if (Math.abs(x) < 1 && Math.abs(y) < 1) continue;
      el.animate([{ translate: `${x}px ${y}px` }, { translate: "0px 0px" }], { duration: SLIDE, delay, easing: EASE, fill: "backwards" });
    }

    // What stands under the list goes with it. A list that scrolls in a box of its own only keeps room for its last rows.
    const lost = before.height - list.offsetHeight;
    const style = getComputedStyle(list);
    const side = style.overflowY === "visible" ? "marginBottom" : "paddingBottom";
    if (Math.abs(lost) >= 1 && (lost > 0 || side === "marginBottom")) {
      const own = parseFloat(style[side]) || 0;
      list.animate([{ [side]: `${own + lost}px` }, { [side]: `${own}px` }], { duration: SLIDE, delay, easing: EASE, fill: "backwards" });
    }

    for (const id of change.went) {
      const row = before.rows.get(id);
      if (!row) continue;
      const ghost = ghostOf(row);
      list.prepend(ghost);
      const at = ghost.getBoundingClientRect();
      ghost.style.top = `${origin.top + row.box.top - before.origin.top - at.top}px`;
      ghost.style.left = `${origin.left + row.box.left - before.origin.left - at.left}px`;
      ghost.animate([{ opacity: 1 }, { opacity: 0 }], { duration: FADE, fill: "forwards" });
      // By the clock: a page in the background may never hear that an animation ended.
      window.setTimeout(() => ghost.remove(), FADE);
    }
  }

  render() {
    return null;
  }
}

/** A list whose rows or cards, each with `data-row`, move as {@link ListMotion} says. */
export const MovingList: React.FC<React.ComponentProps<"ul"> & Pick<ListMotionProps, "view">> = ({ view, children, ...props }) => {
  const list = React.useRef<HTMLUListElement>(null);
  return (
    <ul ref={list} {...props}>
      <ListMotion list={list} view={view} />
      {children}
    </ul>
  );
};

/** The same for a block that holds its lists in groups. */
export const MovingBlock: React.FC<React.ComponentProps<"div"> & Pick<ListMotionProps, "view">> = ({ view, children, ...props }) => {
  const list = React.useRef<HTMLDivElement>(null);
  return (
    <div ref={list} {...props}>
      <ListMotion list={list} view={view} />
      {children}
    </div>
  );
};
