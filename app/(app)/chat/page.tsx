import { Suspense } from "react";
import { ChatScreen } from "@/components/modules/assistant";

/** `/chat`: the full-page AI. The open chat is read from the address, which needs its own Suspense boundary. */
export default function ChatPage() {
  return (
    <Suspense fallback={null}>
      <ChatScreen />
    </Suspense>
  );
}
