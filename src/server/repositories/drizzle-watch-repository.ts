import { randomUUID } from "node:crypto";

import { and, asc, desc, eq } from "drizzle-orm";

import { db } from "../../db/client.js";
import { notificationLogs, seatAvailabilityEvents, watchRequests } from "../../db/schema.js";
import type { AvailableTrain } from "../services/availability-provider.js";
import type {
  AvailabilityEventRecord,
  CreateWatchRequestInput,
  NotificationLogRecord,
  WatchRepository,
  WatchRequestRecord,
  WatchRequestStatus,
} from "./watch-repository.js";

export class DrizzleWatchRepository implements WatchRepository {
  async createWatchRequest(input: CreateWatchRequestInput): Promise<WatchRequestRecord> {
    const id = randomUUID();
    const now = new Date();
    const watchRequest: WatchRequestRecord = {
      id,
      status: "active",
      createdAt: now,
      updatedAt: now,
      ...input,
    };

    await db.insert(watchRequests).values(watchRequest);
    return watchRequest;
  }

  async listWatchRequests(userId: number): Promise<WatchRequestRecord[]> {
    return db
      .select()
      .from(watchRequests)
      .where(eq(watchRequests.userId, userId))
      .orderBy(desc(watchRequests.createdAt));
  }

  async listActiveWatchRequests(limit: number): Promise<WatchRequestRecord[]> {
    return db
      .select()
      .from(watchRequests)
      .where(eq(watchRequests.status, "active"))
      .orderBy(asc(watchRequests.createdAt))
      .limit(limit);
  }

  async getWatchRequest(userId: number, id: string): Promise<WatchRequestRecord | null> {
    const [watchRequest] = await db
      .select()
      .from(watchRequests)
      .where(and(eq(watchRequests.userId, userId), eq(watchRequests.id, id)))
      .limit(1);

    return watchRequest ?? null;
  }

  async updateWatchRequestStatus(
    userId: number,
    id: string,
    status: WatchRequestStatus,
  ): Promise<WatchRequestRecord | null> {
    await db
      .update(watchRequests)
      .set({ status, updatedAt: new Date() })
      .where(and(eq(watchRequests.userId, userId), eq(watchRequests.id, id)));

    return this.getWatchRequest(userId, id);
  }

  async recordAvailabilityEvents(
    watchRequest: WatchRequestRecord,
    trains: AvailableTrain[],
  ): Promise<AvailabilityEventRecord[]> {
    if (trains.length === 0) {
      return [];
    }

    const detectedAt = new Date();
    const events = trains.map((train) => ({
      id: randomUUID(),
      watchRequestId: watchRequest.id,
      trainNo: train.trainNo,
      departureTime: train.departureTime,
      arrivalTime: train.arrivalTime,
      seatType: train.seatType,
      available: true,
      detectedAt,
    }));

    await db.insert(seatAvailabilityEvents).values(events);
    return events;
  }

  async recordNotification(
    input: Omit<NotificationLogRecord, "id" | "createdAt" | "sentAt">,
  ): Promise<NotificationLogRecord> {
    const { availabilityEventId, ...notificationInput } = input;
    const notification: NotificationLogRecord = {
      id: randomUUID(),
      createdAt: new Date(),
      sentAt: input.deliveryStatus === "sent" ? new Date() : null,
      ...input,
    };

    await db.insert(notificationLogs).values({
      ...notificationInput,
      id: notification.id,
      seatAvailabilityEventId: availabilityEventId,
      createdAt: notification.createdAt,
      sentAt: notification.sentAt,
    });

    return notification;
  }

  async listNotifications(userId: number): Promise<NotificationLogRecord[]> {
    const rows = await db
      .select()
      .from(notificationLogs)
      .where(eq(notificationLogs.userId, userId))
      .orderBy(desc(notificationLogs.createdAt));

    return rows.map(({ seatAvailabilityEventId, ...notification }) => ({
      ...notification,
      availabilityEventId: seatAvailabilityEventId,
    }));
  }
}
