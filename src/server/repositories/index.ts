import { MemoryWatchRepository } from "./memory-watch-repository.js";
import type { WatchRepository } from "./watch-repository.js";

const repositoryDriver = process.env.REPOSITORY_DRIVER ?? "mysql";

export const watchRepository: WatchRepository =
  repositoryDriver === "memory"
    ? new MemoryWatchRepository()
    : new (await import("./drizzle-watch-repository.js")).DrizzleWatchRepository();
