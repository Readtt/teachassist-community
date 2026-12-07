import type { Metadata } from "next";
import { unstable_cache } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "~/server/auth";
import { db } from "~/server/db";
import { course } from "~/server/db/schema";
import Login from "./client";

export const metadata: Metadata = {
  title: "Sign in | Teachassist Community",
  alternates: { canonical: "/login" },
};

// The school list changes rarely, so don't scan the course table on every visit.
const getTrustedSchools = unstable_cache(
  async () => {
    const rows = await db
      .selectDistinct({ schoolIdentifier: course.schoolIdentifier })
      .from(course);
    return rows.map((r) => r.schoolIdentifier);
  },
  ["trusted-schools"],
  { revalidate: 60 * 60 },
);

export default async function Page() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (session) redirect("/");

  return <Login TRUSTED_SCHOOLS={await getTrustedSchools()} />;
}
