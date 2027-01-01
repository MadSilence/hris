export type PublicEnvironmentConfig = {
  environment: {
    basePath: string;
  };
  /** Where the backend answers. Used by this server only. */
  backendUrl: string;
  auth: {
    /** The keys the backend signs its tokens with. */
    jwksUri: string;
  };
  /** Where this app lives: the root (landing, step 1, trial) and every company at `<subdomain>.<rootDomain>`. */
  web: {
    scheme: string;
    rootDomain: string;
  };
};
