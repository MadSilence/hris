"use client";

import { useParams } from "next/navigation";
import { SalaryTab } from "@/components/modules/salary/profile";

export default function SalaryTabPage() {
  const params = useParams();
  const userId = params.id as string;

  // The profile shell clips; the tab scrolls here. Who may open it is the server's answer (`view`, or 403).
  return (
    <div className="h-full w-full overflow-y-auto pb-2">
      <SalaryTab userId={userId}/>
    </div>
  );
}
