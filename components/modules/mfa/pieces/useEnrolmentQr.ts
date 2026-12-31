"use client";

import * as React from "react";
import QRCode from "qrcode";

/**
 * The authenticator's QR code, drawn in the browser: the seed is never an image on the server. The key for typing in
 * is shown when asked for, and by itself when the code could not be drawn.
 */
export const useEnrolmentQr = (otpauthUri: string | undefined, width: number) => {
  const [qr, setQr] = React.useState<string | null>(null);
  const [keyShown, setKeyShown] = React.useState(false);
  React.useEffect(() => {
    if (!otpauthUri) return;
    let alive = true;
    QRCode.toDataURL(otpauthUri, { width, margin: 1 })
      .then((url) => alive && setQr(url))
      .catch(() => alive && setKeyShown(true));
    return () => {
      alive = false;
    };
  }, [otpauthUri, width]);
  return { qr, keyShown, showKey: () => setKeyShown(true) };
};
