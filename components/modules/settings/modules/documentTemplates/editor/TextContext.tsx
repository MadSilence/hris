"use client";

import * as React from "react";
import type { TemplateSigner } from "@/models/documentTemplates";

/** What a chip or a signature in the text needs from around it. */
export type TextFacts = {
  /** Every key a field may have; null until they are read, when none is called gone. */
  fieldKeys: ReadonlySet<string> | null;
  signers: TemplateSigner[];
  names: Record<string, string>;
  /** Whose window is open: a node's position. */
  openAt: number | null;
  onOpen?: (at: number) => void;
  /** The blank being dealt with in the block beside the text. */
  blank?: string | null;
  onBlank?: (id: string) => void;
  /** One person's values by field key: the text is then their document, and a field is what it says. */
  values?: ReadonlyMap<string, PersonValue>;
};

export type PersonValue = { state: "FILLED" | "EMPTY" | "HIDDEN" | "UNKNOWN"; text: string };

const NOTHING: TextFacts = { fieldKeys: null, signers: [], names: {}, openAt: null };

export const TextFactsContext = React.createContext<TextFacts>(NOTHING);
export const useTextFacts = () => React.useContext(TextFactsContext);
