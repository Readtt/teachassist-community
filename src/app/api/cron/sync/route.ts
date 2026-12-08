import { timingSafeEqual } from "crypto";
import { eq, isNull, lt, or } from "drizzle-orm";
import pLimit from "p-limit";
import { env } from "~/env";
import { decryptPassword } from "~/lib/crypto";
import { db } from "~/server/db";
import { user } from "~/server/db/schema";
import syncTA from "~/server/teachassist";

// Nightly grade sync, run by the Vercel Cron in vercel.json. It runs in yul1 with the rest of
// the app because Teachassist only answers Canadian IPs.
export const dynamic = "force-dynamic";
// Hobby plan ceiling with fluid compute (vercel.json sets "fluid": true).
export const maxDuration = 300;

const STALE_AFTER_MS = 27 * 24 * 60 * 60 * 1000;
const CONCURRENCY = 8;
// Stop starting new syncs this long into the run so in-flight ones finish before maxDuration.
// Students skipped here are still stale, so the next night picks them up.
const START_DEADLINE_MS = 240_000;

function authorized(request: Request) {
  const secret = env.CRON_SECRET;
  if (!secret) return false;
  const expected = Buffer.from(`Bearer ${secret}`);
  const actual = Buffer.from(request.headers.get("authorization") ?? "");
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export async function GET(request: Request) {
  if (!authorized(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const startedAt = Date.now();
  console.log("Starting sync-all-users cron job");

  const cutoffDate = new Date(startedAt - STALE_AFTER_MS);

  let users;
  try {
    users = await db
      .select()
      .from(user)
      .where(or(isNull(user.lastSyncedAt), lt(user.lastSyncedAt, cutoffDate)));
    console.log(`Users fetched from DB: ${users.length}`);
  } catch (err) {
    console.error("Failed to fetch users from DB", err);
    return Response.json({ error: "Failed to fetch users" }, { status: 500 });
  }

  const validUsers = users.filter((u) => u.studentId && u.taPassword);
  const skippedCount = users.length - validUsers.length;

  let successCount = 0;
  let errorCount = 0;
  let deactivatedCount = 0;
  let deferredCount = 0;

  const limit = pLimit(CONCURRENCY);

  await Promise.allSettled(
    validUsers.map((u) =>
      limit(async () => {
        if (Date.now() - startedAt > START_DEADLINE_MS) {
          deferredCount++;
          return;
        }
        try {
          // syncTA reports failures as { error } rather than throwing.
          const result = await syncTA({
            bypassLimit: true,
            manualDecryptedCredentials: {
              studentId: u.studentId,
              password: decryptPassword(u.taPassword),
            },
          });
          if (result.error) throw new Error(result.error);
          console.log(`Synced ${u.studentId}`);
          successCount++;
        } catch (error) {
          const message =
            error instanceof Error ? error.message : String(error);

          // Only a rejected login marks the student inactive; outages and timeouts do not.
          if (message === "Invalid student number or password") {
            console.error(
              `Unable to log in for ${u.studentId}; setting status to inactive`,
            );
            try {
              await db
                .update(user)
                .set({ isActive: false })
                .where(eq(user.id, u.id));
              deactivatedCount++;
            } catch (updateErr) {
              console.error(
                `Failed to set ${u.studentId} inactive`,
                updateErr instanceof Error ? updateErr.message : updateErr,
              );
            }
          } else {
            console.error(`Sync failed for ${u.studentId}: ${message}`);
            errorCount++;
          }
        }
      }),
    ),
  );

  const summary = {
    total: users.length,
    attempted: validUsers.length - deferredCount,
    success: successCount,
    skipped: skippedCount,
    failed: errorCount,
    deactivated: deactivatedCount,
    deferred: deferredCount,
    durationMs: Date.now() - startedAt,
  };
  console.log("Sync batch complete", JSON.stringify(summary));

  return Response.json(summary);
}
