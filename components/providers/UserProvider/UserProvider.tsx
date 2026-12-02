"use client";

import { PropsWithChildren } from "react";
import { SWRConfig } from "swr";
import type { User } from "@/models/user/User";

const fetcher = (url: string) =>
  fetch(url, { credentials: "include" }).then((r) => {
    if (!r.ok) throw new Error("Failed to fetch");
    return r.json();
  });

type Props = PropsWithChildren<{ userId: string; initialUser: User }>;

export function UserProvider({ children, userId, initialUser }: Props) {
  return (
    <SWRConfig
      key={userId}
      value={{
        provider: () => new Map(),
        fetcher,
        fallback: { [`/api/users/${userId}`]: initialUser },
        dedupingInterval: 30_000,
        revalidateOnFocus: false,
        // The layout read this person on the server a moment ago and handed it over as the fallback: reading it again
        // on mount was the same request twice (HARDENING_PLAN 5.5). A key with no data is still read on mount, and
        // `mutate()` after a save always reads.
        revalidateIfStale: false,
      }}
    >
      {children}
    </SWRConfig>
  );
}
