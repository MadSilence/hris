"use client";

import type { FC } from "react";
import { useMyTasks } from "@/components/modules/lifecycle/hooks/useLifecycleQueries";
import { RequestBoxes, isDocumentRequest } from "@/components/modules/documents/components/RequestBox";

/** The doctor's notes the reader is asked for, on top of their own Time off tab. */
export const NoteRequests: FC<{ userId: string }> = ({ userId }) => {
  const mine = useMyTasks(false);
  const notes = (mine.data ?? []).filter((task) => task.timeOff && isDocumentRequest(task) && task.subject.id === userId);
  return <RequestBoxes tasks={notes} onUploadedAction={() => void mine.refetch()} />;
};
