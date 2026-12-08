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

  // A cache miss for this optional list should never prevent the form from rendering.
  const schools = await getTrustedSchools().catch(() => {
    console.warn("Could not load the school list for the sign-in page.");
    return [];
  });
  return <Login TRUSTED_SCHOOLS={schools} />;
}
