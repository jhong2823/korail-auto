import { createAvailabilityProvider } from "../services/availability-provider-factory.js";
import { WatchService } from "../services/watch-service.js";
import { watchRepository } from "../repositories/index.js";

export type WatchScheduler = {
  stop: () => void;
};

export function startWatchScheduler(): WatchScheduler | null {
  if (process.env.WATCH_SCHEDULER_ENABLED === "false") {
    return null;
  }

  const intervalSeconds = Number.parseInt(process.env.POLL_INTERVAL_SECONDS ?? "45", 10);
  const intervalMs = Math.max(intervalSeconds, 10) * 1000;
  const watchService = new WatchService(watchRepository, createAvailabilityProvider());
  let running = false;

  const tick = async () => {
    if (running) {
      return;
    }

    running = true;
    try {
      const result = await watchService.pollActiveWatches();

      if (result.checked > 0) {
        console.log(
          `watch scheduler checked=${result.checked} detected=${result.detected} notified=${result.notified} failed=${result.failed}`,
        );
      }
    } catch (error) {
      console.error("watch scheduler failed", error);
    } finally {
      running = false;
    }
  };

  const timer = setInterval(() => {
    void tick();
  }, intervalMs);
  timer.unref();
  void tick();

  return {
    stop: () => clearInterval(timer),
  };
}
