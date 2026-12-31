"use client";

import * as React from "react";
import type { Editor } from "@tiptap/react";
import { PAGE_BREAK, SIGNATURE } from "./templateText";
import { PAGE, paginate, type MeasuredBlock } from "./paginate";
import { pushesKey, type Push } from "./extensions";

/** Splits the running text into printed pages; the number of them. */
export const usePages = (editor: Editor | null): number => {
  const [count, setCount] = React.useState(1);

  React.useEffect(() => {
    if (!editor) return;
    const measure = () => {
      if (editor.isDestroyed) return;
      const { view, state } = editor;
      const blocks: (MeasuredBlock & { nodes: { from: number; to: number }[] })[] = [];
      let pushed = 0;
      const applied: Push[] = (pushesKey.getState(state)?.find() ?? []).map((d) => ({ from: d.from, to: d.to, height: (d.spec as { height: number }).height }));
      const pushes = new Map(applied.map((p) => [p.from, p.height]));
      let before: string | null = null;
      state.doc.forEach((node, from) => {
        const dom = view.nodeDOM(from);
        if (!(dom instanceof HTMLElement)) return;
        const nodeAt = { from, to: from + node.nodeSize };
        const last = blocks.at(-1);
        const second = node.type.name === SIGNATURE && before === SIGNATURE && last?.nodes.length === 1;
        before = second ? null : node.type.name;
        if (second && last) {
          last.nodes.push(nodeAt);
          last.bottom = Math.max(last.bottom, dom.offsetTop + dom.offsetHeight - pushed);
          return;
        }
        pushed += pushes.get(from) ?? 0;
        blocks.push({
          top: dom.offsetTop - pushed,
          bottom: dom.offsetTop + dom.offsetHeight - pushed,
          breaksAfter: node.type.name === PAGE_BREAK,
          nodes: [nodeAt],
        });
      });
      const pages = paginate(blocks, view.dom.offsetTop - PAGE.padTop);
      const next: Push[] = pages.spacers.flatMap(({ index, height }) => blocks[index].nodes.map((n) => ({ ...n, height: Math.round(height) })));
      setCount(pages.count);
      if (JSON.stringify(next) === JSON.stringify(applied)) return;
      view.dispatch(state.tr.setMeta(pushesKey, next).setMeta("addToHistory", false));
    };
    let frame = 0;
    const later = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(measure);
    };
    editor.on("update", later);
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(later);
    // The view can come after this effect, or be built anew under it.
    const watch = () => {
      if (editor.isDestroyed) return;
      observer?.disconnect();
      observer?.observe(editor.view.dom);
      later();
    };
    watch();
    editor.on("mount", watch);
    return () => {
      cancelAnimationFrame(frame);
      editor.off("update", later);
      editor.off("mount", watch);
      observer?.disconnect();
    };
  }, [editor]);

  return count;
};
