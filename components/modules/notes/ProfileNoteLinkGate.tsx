"use client";

import * as React from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { AccessDenied } from "@/components/auth/AccessDenied";

/**
 * A link to a note opened by somebody who may not read the notes about that person (N21): the product's private page,
 * in place of the whole profile — never the note, and not the person's other tabs under it, which is where the tab
 * row's rule (W11) would otherwise send them. The capabilities are the server's answer for this person.
 */
export const ProfileNoteLinkGate: React.FC<{
  userId: string;
  capabilities?: Record<string, string[]>;
  children: React.ReactNode;
}> = ({ userId, capabilities, children }) => {
  const pathname = usePathname();
  const params = useSearchParams();
  const onNoteLink = pathname === `/organization/people/${userId}/notes` && params.has("note");
  const mayRead = (capabilities?.["PEOPLE.NOTES"] ?? []).includes("VIEW");
  if (onNoteLink && capabilities !== undefined && !mayRead) return <AccessDenied />;
  return <>{children}</>;
};
