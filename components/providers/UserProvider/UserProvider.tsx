"use client";

import { PropsWithChildren } from "react";
import { SWRConfig } from "swr";
import type { User } from "@/models/user/User";

type Props = PropsWithChildren<{ userId: string; initialUser: User }>;

export function UserProvider({ children, userId, initialUser }: Props) {
  return (
    <SWRConfig
      key={userId}
      value={{
        provider: () => new Map(),
        fallback: { [`/api/users/${userId}`]: initialUser },
        dedupingInterval: 30_000,
        revalidateOnFocus: false,
        // The layout just read this person on the server and passed it as the fallback; a key with no data is
        // still read on mount, and `mutate()` after a save always reads.
        revalidateIfStale: false,
      }}
    >
      {children}
    </SWRConfig>
  );
}
