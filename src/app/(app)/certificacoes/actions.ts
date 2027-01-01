"use server";

import { z } from "zod";
import { CERTIFICATION_STATUSES, CERTIFICATIONS } from "@/lib/certifications";
import { db } from "@/lib/db";
import { getUser } from "@/lib/session";

const slugSchema = z.enum(CERTIFICATIONS.map((item) => item.slug));
const statusSchema = z.enum(CERTIFICATION_STATUSES.map((item) => item.value));

/** Returns false when nothing was saved. */
export async function setCertificationStatus(slugInput: string, statusInput: string): Promise<boolean> {
  const user = await getUser();
  const slug = slugSchema.safeParse(slugInput);
  const status = statusSchema.safeParse(statusInput);
  if (!user || !slug.success || !status.success) return false;
  await db.certificationProgress.upsert({
    where: { userId_slug: { userId: user.id, slug: slug.data } },
    create: { userId: user.id, slug: slug.data, status: status.data },
    update: { status: status.data },
  });
  return true;
}
