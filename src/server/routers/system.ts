import { publicProcedure, router } from "../_core/trpc.js";
import { createAvailabilityProvider } from "../services/availability-provider-factory.js";

export const systemRouter = router({
  health: publicProcedure.query(() => ({ ok: true, service: "korail-auto", mode: "alert-assistant" })),

  database: publicProcedure.query(async () => {
    if (process.env.REPOSITORY_DRIVER === "memory") {
      return { ok: true, driver: "memory" as const };
    }

    const { pingDatabase } = await import("../../db/client.js");
    await pingDatabase();

    return { ok: true, driver: "mysql" as const };
  }),

  provider: publicProcedure.query(() => ({
    availabilityProvider: process.env.AVAILABILITY_PROVIDER ?? "mock",
    schedulerEnabled: process.env.WATCH_SCHEDULER_ENABLED !== "false",
    pollIntervalSeconds: Number.parseInt(process.env.POLL_INTERVAL_SECONDS ?? "45", 10),
  })),

  providerTest: publicProcedure.query(async () => {
    const provider = createAvailabilityProvider();
    const trains = await provider.search({
      departureStationCode: "SEOUL",
      arrivalStationCode: "BUSAN",
      departureDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10),
      timeFrom: "09:00",
      timeTo: "12:00",
      passengerCount: 1,
      seatType: "any",
    });

    return { ok: true, trainCount: trains.length, trains };
  }),
});
