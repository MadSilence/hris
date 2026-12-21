"use client";

import { useParams } from "next/navigation";
import { SalaryTab } from "@/components/modules/salary/profile";

export default function SalaryTabPage() {
  const params = useParams();
  const userId = params.id as string;

  // Who may open it is the server's answer (`view`, or 403).
  return (
    <div className="w-full pb-2">
      <SalaryTab userId={userId}/>
    </div>
  );
}
