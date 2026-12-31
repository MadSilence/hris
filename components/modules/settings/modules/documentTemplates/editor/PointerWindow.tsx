"use client";

import * as React from "react";
import type { Editor } from "@tiptap/react";
import { Popover, PopoverAnchor, PopoverArrow, PopoverContent } from "@/components/desact/popover";
import { cn } from "@/lib/cn";

/** A small window tied to a place in the text. A click outside or Esc closes it; what was changed is already kept. */
export const PointerWindow: React.FC<{
  editor: Editor;
  at: number;
  label: string;
  className?: string;
  onClose: () => void;
  children: React.ReactNode;
}> = ({ editor, at, label, className, onClose, children }) => {
  const anchor = React.useRef({ getBoundingClientRect: () => new DOMRect() });
  anchor.current.getBoundingClientRect = () => {
    const dom = editor.isDestroyed ? null : editor.view.nodeDOM(at);
    if (!(dom instanceof HTMLElement)) return new DOMRect();
    // A chip's own box: its wrapper is as wide as the line it breaks over.
    return (dom.querySelector("[data-chip]") ?? dom).getBoundingClientRect();
  };
  return (
    <Popover open onOpenChange={(open) => !open && onClose()}>
      <PopoverAnchor virtualRef={anchor} />
      <PopoverContent
        aria-label={label}
        sideOffset={4}
        onCloseAutoFocus={(event) => event.preventDefault()}
        className={cn("flex w-80 flex-col gap-4 rounded-card p-[18px] shadow-dialog", className)}
      >
        {children}
        <PopoverArrow />
      </PopoverContent>
    </Popover>
  );
};
