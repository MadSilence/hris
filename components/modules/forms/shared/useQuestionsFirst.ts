"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { useAppDataContext } from "@/components/providers/AppDataProvider";
import type { Form } from "@/models/forms";
import { formsQueryKeys } from "@/lib/queryKeys/forms";
import { emptyQuestions, emptyQuestionsHref } from "./emptyQuestions";

/**
 * Send, pressed where the questions are not on the screen: with a question that has no text the editor opens at it, else
 * `send` runs. A form that could not be read goes on to the Send window, where the server says what is wrong.
 */
export const useQuestionsFirst = () => {
  const { internalApiClient } = useAppDataContext();
  const client = useQueryClient();
  const router = useRouter();
  const [checking, setChecking] = useState(false);
  const start = useCallback(async (formId: string, send: () => void) => {
    setChecking(true);
    try {
      const form = await client.fetchQuery<Form>({
        queryKey: formsQueryKeys.one(formId),
        queryFn: () => internalApiClient.get<Form>(`/forms/${formId}`),
      });
      if (emptyQuestions(form.questions).length > 0) return router.push(emptyQuestionsHref(formId));
    } catch {
      // Said by the Send window.
    } finally {
      setChecking(false);
    }
    send();
  }, [client, internalApiClient, router]);
  return { start, checking };
};
