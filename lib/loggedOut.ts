const KEY = "noddo.logged-out";

/** Said by whatever sends the tab to the login because the session ended — never by signing out. */
export const noteLoggedOut = () => {
  try {
    sessionStorage.setItem(KEY, "1");
  } catch {
    // No storage: nothing opens by itself after signing in.
  }
};

/** Whether this tab came back from such a login; answered once. */
export const loggedOutWhileWorking = (): boolean => {
  try {
    const was = sessionStorage.getItem(KEY) === "1";
    sessionStorage.removeItem(KEY);
    return was;
  } catch {
    return false;
  }
};
