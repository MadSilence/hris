"use client";

import { useParams, usePathname, useRouter, useSearchParams } from "next/navigation";
import { PersonalInfoContainer } from "@/components/modules/organization/modules/profile/components/PersonalInfoContainer/PersonalInfoContainer";
import { useUser } from "@/components/hooks/useUser/useUser";

export default function PersonalInfoPage() {
  const { id } = useParams<{ id: string }>();
  const fillIn = useSearchParams().get("fill") === "1";
  const pathname = usePathname();
  const router = useRouter();
  const { data: user } = useUser(id);
  return (
    <div className="flex flex-1 flex-col">
      <PersonalInfoContainer
        user={user}
        fillIn={fillIn}
        onFillInClosed={() => {
          if (fillIn) router.replace(pathname, { scroll: false });
        }}
      />
    </div>
  );
}
