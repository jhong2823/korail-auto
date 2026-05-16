import { publicProcedure, router } from "../_core/trpc.js";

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
});
