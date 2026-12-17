"use client";

import { useParams } from "next/navigation";
import { PublicProfileContainer } from "@/components/modules/publicProfile";

export default function PublicProfileTabPage() {
  const { id } = useParams<{ id: string }>();
  return (
    <div className="h-full min-h-0">
      <PublicProfileContainer userId={id} />
    </div>
  );
}
