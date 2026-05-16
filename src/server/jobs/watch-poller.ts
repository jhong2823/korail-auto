import type { AvailabilityProvider, AvailabilitySearch, AvailableTrain } from "../services/availability-provider.js";

export type PollResult = {
  checkedAt: Date;
  trains: AvailableTrain[];
};

export class WatchPoller {
  constructor(private readonly availabilityProvider: AvailabilityProvider) {}

  async poll(search: AvailabilitySearch): Promise<PollResult> {
    const trains = await this.availabilityProvider.search(search);

    return {
      checkedAt: new Date(),
      trains,
    };
  }
}
