import "server-only";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import { auth } from "./auth";

// One session lookup per request, shared by the layout, the page and its queries.
export const getSession = cache(async () =>
  auth.api.getSession({ headers: await headers() }),
);

// For page reads: a session that expired mid-visit sends the student to log in instead of
// an error page. Shared layouts are not re-run on navigation, so pages check this themselves.
export async function requireSession() {
  const session = await getSession();
  if (!session) redirect("/login");
  return session;
}
