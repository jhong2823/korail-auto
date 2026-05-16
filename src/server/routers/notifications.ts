import { protectedProcedure, router } from "../_core/trpc.js";
import { watchRepository } from "../repositories/index.js";

export const notificationsRouter = router({
  list: protectedProcedure.query(({ ctx }) => watchRepository.listNotifications(ctx.user.id)),
});
