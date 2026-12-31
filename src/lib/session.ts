import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export type CurrentUser = { id: string; name: string; email: string };

/**
 * Data Access Layer: the single place that checks who is logged in.
 * The proxy only does a fast cookie check. This function validates the
 * session against the database.
 * Returns only the fields the UI needs, never the raw session.
 */
export async function getUser(): Promise<CurrentUser | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) return null;
  const { id, name, email } = session.user;
  return { id, name, email };
}

/** For pages: sends visitors without a valid session to the login. Every protected page must call it. */
export async function requireUser(): Promise<CurrentUser> {
  const user = await getUser();
  if (!user) redirect("/login");
  return user;
}
