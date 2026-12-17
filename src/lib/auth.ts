import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { db } from "@/lib/db";

/**
 * Server-side auth configuration.
 * Reads BETTER_AUTH_SECRET (signs cookies) and BETTER_AUTH_URL from the environment.
 */
export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL,
  database: prismaAdapter(db, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
    // Personal app: the only user is created with `npm run user:create`.
    disableSignUp: true,
    minPasswordLength: 11,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 30, // 30 days: stay logged in on the phone
    updateAge: 60 * 60 * 24, // refresh the expiry once a day while in use
  },
  // Limits login attempts per IP, to slow down password guessing (brute force).
  rateLimit: {
    enabled: true,
    customRules: {
      "/sign-in/email": { window: 60, max: 5 },
    },
  },
  telemetry: { enabled: false },
  // Must be the last plugin: lets Server Actions set cookies.
  plugins: [nextCookies()],
});
