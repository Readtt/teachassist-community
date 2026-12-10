import { redirect } from "next/navigation";
import { getLastSyncedAt, getUserClasses } from "~/server/queries";
import { getSession } from "~/server/session";
import { AppShell } from "./_components/app-shell";
import { SyncProvider } from "./_components/sync";

export const dynamic = "force-dynamic";

export default async function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session) redirect("/login");

  const [classes, lastSyncedAt] = await Promise.all([
    getUserClasses(),
    getLastSyncedAt(session.user.id),
  ]);

  // The school most of the student's classes belong to, shown in the top bar.
  const counts = new Map<string, number>();
  for (const c of classes)
    counts.set(c.schoolIdentifier, (counts.get(c.schoolIdentifier) ?? 0) + 1);
  const school =
    [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

  return (
    <SyncProvider
      lastSyncedAt={lastSyncedAt?.toISOString() ?? null}
      serverNow={Date.now()}
    >
      <AppShell studentNumber={session.user.name} school={school}>
        {children}
      </AppShell>
    </SyncProvider>
  );
}
