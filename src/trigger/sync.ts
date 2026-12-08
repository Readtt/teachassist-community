import { task } from "@trigger.dev/sdk/v3";

// The nightly sync moved to a Vercel Cron (src/app/api/cron/sync/route.ts) because Trigger.dev
// runs in the US and Teachassist only answers Canadian IPs. Deploying this unscheduled task
// replaces "sync-all-users-task", which removes its declarative 1 AM schedule on Trigger.dev.
// The next change deletes this file and the rest of the Trigger.dev setup.
export const retiredSyncTask = task({
  id: "sync-all-users-retired",
  run: async () => ({ retired: true }),
});
