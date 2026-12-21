"use client";

import { useParams } from "next/navigation";
import { PublicProfileContainer } from "@/components/modules/publicProfile";

export default function PublicProfileTabPage() {
  const { id } = useParams<{ id: string }>();
  return (
    <div className="flex flex-1 flex-col">
      <PublicProfileContainer userId={id} />
    </div>
  );
}
