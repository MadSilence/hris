import * as React from "react";
import { Skeleton } from "@/components/desact/skeleton";
import { ProfileColumn, ProfileColumnsRow, ProfileStage } from "./ProfileStage";

/** The page's shapes while it loads, where they will be: the card, About's lines, four columns. */
export const PublicProfileSkeleton: React.FC = () => (
  <div className="px-6 pt-6 pb-28" aria-busy>
    <ProfileStage
      card={<Skeleton className="h-[310px] w-[560px] max-w-full shrink-0 rounded-profile-card @max-[1000px]/page:w-[460px]" />}
      right={
        <div className="flex flex-col gap-3 pt-2">
          <Skeleton className="h-6 w-full" />
          <Skeleton className="h-6 w-11/12" />
          <Skeleton className="h-6 w-2/3" />
          <Skeleton className="mt-6 h-5 w-48" />
          <Skeleton className="h-4 w-64" />
        </div>
      }
    />
    <ProfileColumnsRow>
      {(["narrow", "wide", "narrow", "narrow"] as const).map((weight, i) => (
        <ProfileColumn key={i} weight={weight}>
          <Skeleton className="mb-5 h-5 w-24" />
          <div className="flex flex-col gap-3">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-4 w-3/5" />
          </div>
        </ProfileColumn>
      ))}
    </ProfileColumnsRow>
  </div>
);
