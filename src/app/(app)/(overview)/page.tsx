import type { Metadata } from "next";
import { getUserClasses, getUserClassStandings } from "~/server/queries";
import Dashboard from "./dashboard";

export const metadata: Metadata = { title: "Overview" };

export default async function OverviewPage({
  searchParams,
}: {
  searchParams: Promise<{ created?: string }>;
}) {
  const [classes, standings, { created }] = await Promise.all([
    getUserClasses(),
    getUserClassStandings(),
    searchParams,
  ]);

  return (
    <Dashboard
      classes={classes}
      standings={standings}
      isNewAccount={created !== undefined}
    />
  );
}
