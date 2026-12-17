import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

export type CurrentUser = { id: string; name: string; email: string };

/**
 * Data Access Layer: the single place that checks who is logged in.
 * The proxy only does a fast cookie check. This function validates the
 * session against the database, so every protected page must call it.
 * Returns only the fields the UI needs, never the raw session.
 */
export async function requireUser(): Promise<CurrentUser> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");
  const { id, name, email } = session.user;
  return { id, name, email };
}
