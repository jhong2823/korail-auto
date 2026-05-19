import { WatchPoller } from "../jobs/watch-poller.js";
import type { WatchRepository, WatchRequestRecord } from "../repositories/watch-repository.js";
import type { AvailabilityProvider, AvailabilitySearch } from "./availability-provider.js";
import { buildAdminUrl, buildCancelWatchUrl, buildKorailTicketUrl, formatWatchCondition } from "./korail-link.js";
import { NotificationService } from "./notification-service.js";

export type CreateWatchResult = {
  watchRequest: WatchRequestRecord;
  previewTrainCount: number;
  notificationQueued: boolean;
};

export type PollActiveWatchesResult = {
  checked: number;
  detected: number;
  notified: number;
  failed: number;
};

export class WatchService {
  private readonly poller: WatchPoller;

  constructor(
    private readonly repository: WatchRepository,
    availabilityProvider: AvailabilityProvider,
    private readonly notificationService = new NotificationService(),
  ) {
    this.poller = new WatchPoller(availabilityProvider);
  }

  async create(userId: number, input: AvailabilitySearch): Promise<CreateWatchResult> {
    const watchRequest = await this.repository.createWatchRequest({ userId, ...input });
    const pollResult = await this.pollOnce(watchRequest);
    let resultWatchRequest = watchRequest;

    if (pollResult.notified && !pollResult.failed) {
      resultWatchRequest =
        (await this.repository.updateWatchRequestStatus(userId, watchRequest.id, "completed")) ?? watchRequest;
    }

    return {
      watchRequest: resultWatchRequest,
      previewTrainCount: pollResult.trainCount,
      notificationQueued: pollResult.notified && !pollResult.failed,
    };
  }

  async preview(input: AvailabilitySearch) {
    return this.poller.poll(input);
  }

  async pollActiveWatches(limit = 25): Promise<PollActiveWatchesResult> {
    const watchRequests = await this.repository.listActiveWatchRequests(limit);
    let detected = 0;
    let notified = 0;
    let failed = 0;

    for (const watchRequest of watchRequests) {
      const pollResult = await this.pollOnce(watchRequest);

      if (pollResult.trainCount > 0) {
        detected += 1;
      }

      if (pollResult.notified) {
        notified += 1;
      }

      if (pollResult.failed) {
        failed += 1;
      }

      if (pollResult.notified && !pollResult.failed) {
        await this.repository.updateWatchRequestStatus(watchRequest.userId, watchRequest.id, "completed");
      }
    }

    return {
      checked: watchRequests.length,
      detected,
      notified,
      failed,
    };
  }

  private async pollOnce(watchRequest: WatchRequestRecord): Promise<{
    trainCount: number;
    notified: boolean;
    failed: boolean;
  }> {
    try {
      const pollResult = await this.poller.poll(watchRequest);
      const notified = await this.handlePollResult(watchRequest, pollResult.trains);

      return {
        trainCount: pollResult.trains.length,
        notified,
        failed: false,
      };
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      await this.recordProviderFailure(watchRequest, message);

      return {
        trainCount: 0,
        notified: true,
        failed: true,
      };
    }
  }

  private async handlePollResult(
    watchRequest: WatchRequestRecord,
    trains: Awaited<ReturnType<WatchPoller["poll"]>>["trains"],
  ): Promise<boolean> {
    const events = await this.repository.recordAvailabilityEvents(watchRequest, trains);

    if (events.length === 0) {
      return false;
    }

    const title = "KTX seat availability detected";
    const body = `${formatWatchCondition(watchRequest)}\nOpen Korail now and book manually.`;
    const deliveryResult = await this.notificationService.send({
      title,
      body,
      buttons: buildNotificationButtons(watchRequest),
    });

    await this.repository.recordNotification({
      userId: watchRequest.userId,
      watchRequestId: watchRequest.id,
      availabilityEventId: events[0]?.id ?? null,
      title,
      body,
      deliveryStatus: deliveryResult.status,
    });

    return true;
  }

  private async recordProviderFailure(watchRequest: WatchRequestRecord, message: string): Promise<void> {
    const title = "KTX search failed";
    const body = `${formatWatchCondition(watchRequest)}\n${message}`;
    const deliveryResult = await this.notificationService.send({
      title,
      body,
      buttons: buildNotificationButtons(watchRequest),
    });

    await this.repository.recordNotification({
      userId: watchRequest.userId,
      watchRequestId: watchRequest.id,
      availabilityEventId: null,
      title,
      body: body.slice(0, 512),
      deliveryStatus: deliveryResult.status,
    });
  }
}

function buildNotificationButtons(watchRequest: WatchRequestRecord) {
  return [
    { text: "Open Korail", url: buildKorailTicketUrl(watchRequest) },
    { text: "Admin", url: buildAdminUrl() },
    { text: "Cancel watch", url: buildCancelWatchUrl(watchRequest.id) },
  ];
}
