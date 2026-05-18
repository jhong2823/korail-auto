import { MemoryWatchRepository } from "./memory-watch-repository.js";
import { MemoryDeviceRepository } from "./memory-device-repository.js";
import type { DeviceRepository } from "./device-repository.js";
import type { WatchRepository } from "./watch-repository.js";

const repositoryDriver = process.env.REPOSITORY_DRIVER ?? "mysql";

export const watchRepository: WatchRepository =
  repositoryDriver === "memory"
    ? new MemoryWatchRepository()
    : new (await import("./drizzle-watch-repository.js")).DrizzleWatchRepository();

export const deviceRepository: DeviceRepository =
  repositoryDriver === "memory"
    ? new MemoryDeviceRepository()
    : new (await import("./drizzle-device-repository.js")).DrizzleDeviceRepository();
