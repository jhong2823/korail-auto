import { WatchPoller } from "../jobs/watch-poller.js";
import type { WatchRepository, WatchRequestRecord } from "../repositories/watch-repository.js";
import type { AvailabilityProvider, AvailabilitySearch } from "./availability-provider.js";

export type CreateWatchResult = {
  watchRequest: WatchRequestRecord;
  previewTrainCount: number;
  notificationQueued: boolean;
};

export class WatchService {
  private readonly poller: WatchPoller;

  constructor(
    private readonly repository: WatchRepository,
    availabilityProvider: AvailabilityProvider,
  ) {
    this.poller = new WatchPoller(availabilityProvider);
  }

  async create(userId: number, input: AvailabilitySearch): Promise<CreateWatchResult> {
    const watchRequest = await this.repository.createWatchRequest({ userId, ...input });
    const pollResult = await this.poller.poll(input);
    const events = await this.repository.recordAvailabilityEvents(watchRequest, pollResult.trains);

    if (events.length > 0) {
      await this.repository.recordNotification({
        userId,
        watchRequestId: watchRequest.id,
        availabilityEventId: events[0]?.id ?? null,
        title: "KTX 좌석 가능성 감지",
        body: `${input.departureStationCode} → ${input.arrivalStationCode} 조건에서 좌석 가능성이 감지되었습니다. 공식 코레일 앱/웹에서 직접 확인하세요.`,
        deliveryStatus: "queued",
      });
    }

    return {
      watchRequest,
      previewTrainCount: pollResult.trains.length,
      notificationQueued: events.length > 0,
    };
  }

  async preview(input: AvailabilitySearch) {
    return this.poller.poll(input);
  }
}
