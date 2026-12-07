export const dynamic = "force-dynamic";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Fragment } from "react";
import { auth } from "~/server/auth";
import { getLastSyncedAt, getUserClasses } from "~/server/queries";
import Navbar from "../_components/navbar";
import Home from "./client";

export default async function HomePage() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/login");

  const [userClasses, lastSyncedAt] = await Promise.all([
    getUserClasses(),
    getLastSyncedAt(session.user.id),
  ]);

  return (
    <Fragment>
      <Navbar studentName={session.user.name} />
      <Home
        studentName={session.user.name}
        userClasses={userClasses}
        lastSynced={formatLastSynced(lastSyncedAt)}
      />
    </Fragment>
  );
}

function formatLastSynced(date: Date | null) {
  if (!date) return "Never";
  const minutes = Math.round((Date.now() - date.getTime()) / 60_000);
  const rtf = new Intl.RelativeTimeFormat("en-CA", { numeric: "auto" });
  if (minutes < 60) return rtf.format(-minutes, "minute");
  const hours = Math.round(minutes / 60);
  if (hours < 48) return rtf.format(-hours, "hour");
  return rtf.format(-Math.round(hours / 24), "day");
}
