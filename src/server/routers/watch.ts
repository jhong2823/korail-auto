import { z } from "zod";
import { TRPCError } from "@trpc/server";

import { protectedProcedure, router } from "../_core/trpc.js";
import { watchRepository } from "../repositories/index.js";
import { createAvailabilityProvider } from "../services/availability-provider-factory.js";
import { WatchService } from "../services/watch-service.js";

const watchInput = z.object({
  departureStationCode: z.string().trim().min(2).max(32),
  arrivalStationCode: z.string().trim().min(2).max(32),
  departureDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  timeFrom: z.string().regex(/^\d{2}:\d{2}$/),
  timeTo: z.string().regex(/^\d{2}:\d{2}$/),
  passengerCount: z.number().int().min(1).max(9).default(1),
  seatType: z.enum(["standard", "first", "any"]).default("any"),
});

const watchService = new WatchService(watchRepository, createAvailabilityProvider());

export const watchRouter = router({
  create: protectedProcedure.input(watchInput).mutation(({ ctx, input }) => watchService.create(ctx.user.id, input)),

  list: protectedProcedure.query(({ ctx }) => watchRepository.listWatchRequests(ctx.user.id)),

  get: protectedProcedure.input(z.object({ id: z.string().min(1) })).query(async ({ ctx, input }) => {
    const watchRequest = await watchRepository.getWatchRequest(ctx.user.id, input.id);

    if (!watchRequest) {
      throw new TRPCError({ code: "NOT_FOUND", message: "감시 요청을 찾을 수 없습니다." });
    }

    return watchRequest;
  }),

  previewAvailability: protectedProcedure.input(watchInput).query(({ input }) => watchService.preview(input)),

  pollNow: protectedProcedure.mutation(() => watchService.pollActiveWatches()),

  cancel: protectedProcedure.input(z.object({ id: z.string().min(1) })).mutation(async ({ ctx, input }) => {
    const watchRequest = await watchRepository.updateWatchRequestStatus(ctx.user.id, input.id, "cancelled");

    if (!watchRequest) {
      throw new TRPCError({ code: "NOT_FOUND", message: "감시 요청을 찾을 수 없습니다." });
    }

    return watchRequest;
  }),
});
