"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import { useTranslations } from "next-intl";
import { WaveRings } from "@/components/desact/nod";
import { useHomeMoments, useMomentSeen } from "../hooks/useHomeMoments";

/** The first time off ever approved here, said once on whatever page the person is. */
export const FirstTimeOffToast = () => {
  const t = useTranslations("home");
  const { data } = useHomeMoments();
  const { toldFirstTimeOff } = useMomentSeen();
  const due = data?.firstTimeOff === true;

  useEffect(() => {
    if (!due) return;
    toast.custom(
      () => (
        <div role="status" className="flex items-center gap-3 pr-2">
          <WaveRings count={4} size="sm" className="text-accent" />
          <p>{t("moments.firstTimeOff")}</p>
        </div>
      ),
      { id: "first-time-off" },
    );
    toldFirstTimeOff();
  }, [due, t, toldFirstTimeOff]);

  return null;
};
