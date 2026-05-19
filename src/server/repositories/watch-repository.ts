import type { AvailableTrain, SeatType } from "../services/availability-provider.js";

export type WatchRequestStatus = "active" | "paused" | "completed" | "cancelled";

export type WatchRequestRecord = {
  id: string;
  userId: number;
  departureStationCode: string;
  arrivalStationCode: string;
  departureDate: string;
  timeFrom: string;
  timeTo: string;
  passengerCount: number;
  seatType: SeatType;
  status: WatchRequestStatus;
  createdAt: Date;
  updatedAt: Date;
};

export type CreateWatchRequestInput = Omit<
  WatchRequestRecord,
  "id" | "status" | "createdAt" | "updatedAt"
>;

export type AvailabilityEventRecord = {
  id: string;
  watchRequestId: string;
  trainNo: string;
  departureTime: string;
  arrivalTime: string;
  seatType: Exclude<SeatType, "any">;
  available: boolean;
  detectedAt: Date;
};

export type NotificationLogRecord = {
  id: string;
  userId: number;
  watchRequestId: string;
  availabilityEventId: string | null;
  title: string;
  body: string;
  deliveryStatus: "queued" | "sent" | "failed";
  createdAt: Date;
  sentAt: Date | null;
};

export interface WatchRepository {
  createWatchRequest(input: CreateWatchRequestInput): Promise<WatchRequestRecord>;
  listWatchRequests(userId: number): Promise<WatchRequestRecord[]>;
  listActiveWatchRequests(limit: number): Promise<WatchRequestRecord[]>;
  getWatchRequest(userId: number, id: string): Promise<WatchRequestRecord | null>;
  updateWatchRequestStatus(userId: number, id: string, status: WatchRequestStatus): Promise<WatchRequestRecord | null>;
  recordAvailabilityEvents(watchRequest: WatchRequestRecord, trains: AvailableTrain[]): Promise<AvailabilityEventRecord[]>;
  recordNotification(input: Omit<NotificationLogRecord, "id" | "createdAt" | "sentAt">): Promise<NotificationLogRecord>;
  listNotifications(userId: number): Promise<NotificationLogRecord[]>;
}
