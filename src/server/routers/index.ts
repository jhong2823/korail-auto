import { router } from "../_core/trpc.js";
import { devicesRouter } from "./devices.js";
import { notificationsRouter } from "./notifications.js";
import { stationsRouter } from "./stations.js";
import { systemRouter } from "./system.js";
import { watchRouter } from "./watch.js";

export const appRouter = router({
  system: systemRouter,
  stations: stationsRouter,
  watch: watchRouter,
  devices: devicesRouter,
  notifications: notificationsRouter,
});

export type AppRouter = typeof appRouter;
