"use client";

import * as React from "react";

/** An address for bytes already read, let go of with them. */
export const useBlobUrl = (blob: Blob | undefined): string | null => {
  const [url, setUrl] = React.useState<string | null>(null);
  React.useEffect(() => {
    if (!blob) {
      setUrl(null);
      return;
    }
    const made = URL.createObjectURL(blob);
    setUrl(made);
    return () => URL.revokeObjectURL(made);
  }, [blob]);
  return url;
};
