"use client";

import * as React from "react";

/**
 * What a page may ask of the app frame. `canvas`: the sidebar folds and opens over the page on hover, no padding
 * (unfolds on leaving). `full`: edge to edge under the banners, sidebar unchanged.
 */
export type AppFrameMode = "page" | "canvas" | "full";

type AppFrameContextValue = { mode: AppFrameMode; setMode: (mode: AppFrameMode) => void };

const AppFrameContext = React.createContext<AppFrameContextValue>({ mode: "page", setMode: () => undefined });

export const AppFrameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setMode] = React.useState<AppFrameMode>("page");
  const value = React.useMemo(() => ({ mode, setMode }), [mode]);
  return <AppFrameContext.Provider value={value}>{children}</AppFrameContext.Provider>;
};

export const useAppFrameMode = (): AppFrameMode => React.useContext(AppFrameContext).mode;

/** Puts the frame into `mode` while the calling component is mounted. */
export const useAppFrame = (mode: AppFrameMode) => {
  const { setMode } = React.useContext(AppFrameContext);
  React.useEffect(() => {
    setMode(mode);
    return () => setMode("page");
  }, [mode, setMode]);
};
