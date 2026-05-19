import { randomUUID } from "node:crypto";

import type { AvailableTrain } from "../services/availability-provider.js";
import type {
  AvailabilityEventRecord,
  CreateWatchRequestInput,
  NotificationLogRecord,
  WatchRepository,
  WatchRequestRecord,
  WatchRequestStatus,
} from "./watch-repository.js";

export class MemoryWatchRepository implements WatchRepository {
  private readonly watchRequests = new Map<string, WatchRequestRecord>();
  private readonly availabilityEvents: AvailabilityEventRecord[] = [];
  private readonly notificationLogs: NotificationLogRecord[] = [];

  async createWatchRequest(input: CreateWatchRequestInput): Promise<WatchRequestRecord> {
    const now = new Date();
    const watchRequest: WatchRequestRecord = {
      id: randomUUID(),
      status: "active",
      createdAt: now,
      updatedAt: now,
      ...input,
    };

    this.watchRequests.set(watchRequest.id, watchRequest);
    return watchRequest;
  }

  async listWatchRequests(userId: number): Promise<WatchRequestRecord[]> {
    return [...this.watchRequests.values()]
      .filter((watchRequest) => watchRequest.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async listActiveWatchRequests(limit: number): Promise<WatchRequestRecord[]> {
    return [...this.watchRequests.values()]
      .filter((watchRequest) => watchRequest.status === "active")
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime())
      .slice(0, limit);
  }

  async getWatchRequest(userId: number, id: string): Promise<WatchRequestRecord | null> {
    const watchRequest = this.watchRequests.get(id);

    if (!watchRequest || watchRequest.userId !== userId) {
      return null;
    }

    return watchRequest;
  }

  async updateWatchRequestStatus(
    userId: number,
    id: string,
    status: WatchRequestStatus,
  ): Promise<WatchRequestRecord | null> {
    const watchRequest = await this.getWatchRequest(userId, id);

    if (!watchRequest) {
      return null;
    }

    const updatedWatchRequest: WatchRequestRecord = {
      ...watchRequest,
      status,
      updatedAt: new Date(),
    };

    this.watchRequests.set(id, updatedWatchRequest);
    return updatedWatchRequest;
  }

  async recordAvailabilityEvents(
    watchRequest: WatchRequestRecord,
    trains: AvailableTrain[],
  ): Promise<AvailabilityEventRecord[]> {
    const events = trains.map((train) => ({
      id: randomUUID(),
      watchRequestId: watchRequest.id,
      trainNo: train.trainNo,
      departureTime: train.departureTime,
      arrivalTime: train.arrivalTime,
      seatType: train.seatType,
      available: true,
      detectedAt: new Date(),
    }));

    this.availabilityEvents.push(...events);
    return events;
  }

  async recordNotification(
    input: Omit<NotificationLogRecord, "id" | "createdAt" | "sentAt">,
  ): Promise<NotificationLogRecord> {
    const notification: NotificationLogRecord = {
      id: randomUUID(),
      createdAt: new Date(),
      sentAt: input.deliveryStatus === "sent" ? new Date() : null,
      ...input,
    };

    this.notificationLogs.push(notification);
    return notification;
  }

  async listNotifications(userId: number): Promise<NotificationLogRecord[]> {
    return this.notificationLogs
      .filter((notification) => notification.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }
}
