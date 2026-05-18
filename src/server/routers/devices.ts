import { TRPCError } from "@trpc/server";
import { z } from "zod";

import { protectedProcedure, router } from "../_core/trpc.js";
import { deviceRepository } from "../repositories/index.js";

const deviceInput = z.object({
  pushToken: z.string().trim().min(8).max(512),
  platform: z.enum(["ios", "android", "web"]),
});

export const devicesRouter = router({
  register: protectedProcedure.input(deviceInput).mutation(({ ctx, input }) =>
    deviceRepository.registerDevice({
      userId: ctx.user.id,
      ...input,
    }),
  ),

  list: protectedProcedure.query(({ ctx }) => deviceRepository.listDevices(ctx.user.id)),

  disable: protectedProcedure.input(z.object({ id: z.string().min(1) })).mutation(async ({ ctx, input }) => {
    const device = await deviceRepository.disableDevice(ctx.user.id, input.id);

    if (!device) {
      throw new TRPCError({ code: "NOT_FOUND", message: "Device not found." });
    }

    return device;
  }),
});
