"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { internalApiClient } from "@/components/clients/apiClient";
import type { NoteFieldsPayload } from "@/api/modules/signing/dto";
import type { TextFieldCoverage } from "@/models/textFields";

/** Which profile fields a note to these people may use; null while nobody is chosen. */
export const useNoteFields = (to: NoteFieldsPayload | null): TextFieldCoverage[] | null => {
  const { data } = useQuery<TextFieldCoverage[]>({
    queryKey: ["SIGNING", "NOTE_FIELDS", JSON.stringify(to)],
    queryFn: () => internalApiClient.query<TextFieldCoverage[]>("/documents/requests/fields", { ...to }),
    enabled: to !== null,
    placeholderData: keepPreviousData,
    staleTime: 30_000,
  });
  return to === null ? null : (data ?? null);
};
