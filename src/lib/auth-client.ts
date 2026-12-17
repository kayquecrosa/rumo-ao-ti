import { createAuthClient } from "better-auth/react";

/** Browser-side auth helpers (sign in, sign out). Talks to /api/auth. */
export const authClient = createAuthClient();
