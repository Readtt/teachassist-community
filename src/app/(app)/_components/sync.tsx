"use client";

import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { formatMark, nextSyncIn } from "~/lib/format";
import { syncTAFromClient } from "../actions";

type SyncState = {
  lastSyncedAt: string | null;
  now: number;
  isSyncing: boolean;
  cooldown: string | null;
  sync: () => void;
};

const SyncContext = createContext<SyncState | null>(null);

export function SyncProvider({
  lastSyncedAt,
  serverNow,
  children,
}: {
  lastSyncedAt: string | null;
  serverNow: number;
  children: ReactNode;
}) {
  const router = useRouter();
  const [isSyncing, setIsSyncing] = useState(false);
  const [, startTransition] = useTransition();
  // Start from the server's clock so the first client render matches the HTML,
  // then switch to the browser's clock once hydrated.
  const [now, setNow] = useState(serverNow);

  // Keep "Synced 3m ago" and the cooldown countdown current without a reload.
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(id);
  }, []);

  const cooldown = nextSyncIn(lastSyncedAt, now);

  const sync = useCallback(() => {
    if (isSyncing) return;
    setIsSyncing(true);
    const toastId = toast.loading("Syncing with Teachassist…", {
      description: "This usually takes 10–20 seconds.",
    });

    void syncTAFromClient()
      .then(({ error, data }) => {
        if (error) {
          toast.error("Sync didn't finish", {
            id: toastId,
            description: error,
          });
          return;
        }
        const updates = data?.updates ?? [];
        toast.success(
          updates.length
            ? `${updates.length} mark${updates.length === 1 ? "" : "s"} updated`
            : "You're up to date",
          {
            id: toastId,
            description: updates.length
              ? updates
                  .map(
                    (u) =>
                      `${u.code}: ${formatMark(u.previousMark)} → ${formatMark(u.newMark)}`,
                  )
                  .join("\n")
              : "No new marks since your last sync.",
          },
        );
        startTransition(() => router.refresh());
      })
      .catch(() =>
        toast.error("Couldn't reach the server", {
          id: toastId,
          description: "Check your connection and try again.",
        }),
      )
      .finally(() => setIsSyncing(false));
  }, [isSyncing, router]);

  return (
    <SyncContext.Provider
      value={{ lastSyncedAt, now, isSyncing, cooldown, sync }}
    >
      {children}
    </SyncContext.Provider>
  );
}

export function useSync() {
  const ctx = useContext(SyncContext);
  if (!ctx) throw new Error("useSync must be used inside SyncProvider");
  return ctx;
}
