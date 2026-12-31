"use client";

import * as React from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/desact/dialog";
import { helpArticle } from "@/content/help";
import { Markdown } from "./Markdown";

/**
 * A handbook page over the chat. The help has no page of its own yet, so an answer's article opens here, in the same
 * shapes an answer is drawn in. Loaded only when opened: the articles are too big to ride with every page.
 */
export const HelpArticleDialog: React.FC<{ slug: string; onClose: () => void; onHelp: (slug: string) => void }> = ({
  slug,
  onClose,
  onHelp,
}) => {
  const article = helpArticle(slug);
  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent frame="simple">
        <DialogTitle>{article?.title ?? slug}</DialogTitle>
        {article && <DialogDescription className="text-body text-secondary">{article.summary}</DialogDescription>}
        {article && <Markdown text={article.body} onHelp={onHelp} onNavigate={onClose} className="mt-4 text-body" />}
      </DialogContent>
    </Dialog>
  );
};

