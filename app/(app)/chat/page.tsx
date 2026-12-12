"use client";

import { Suspense, useEffect } from "react";
import { useRouter } from "next/navigation";
import { ChatScreen, useAssistantAbsent } from "@/components/modules/assistant";

/**
 * `/chat`: the full-page AI. With no assistant — switched off, no right, or while acting as somebody else — the address
 * leads Home, since a message typed here would go nowhere. The open chat is read from the address, which needs its own
 * Suspense boundary.
 */
export default function ChatPage() {
  const absent = useAssistantAbsent();
  const router = useRouter();
  useEffect(() => {
    if (absent) router.replace("/dashboard");
  }, [absent, router]);
  if (absent) return null;
  return (
    <Suspense fallback={null}>
      <ChatScreen />
    </Suspense>
  );
}
