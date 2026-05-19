import { protectedProcedure, router } from "../_core/trpc.js";
import { watchRepository } from "../repositories/index.js";
import { NotificationService } from "../services/notification-service.js";

const notificationService = new NotificationService();

export const notificationsRouter = router({
  list: protectedProcedure.query(({ ctx }) => watchRepository.listNotifications(ctx.user.id)),

  test: protectedProcedure.mutation(() =>
    notificationService.send({
      title: "korail-auto test",
      body: "Telegram notification delivery is configured.",
    }),
  ),
});
