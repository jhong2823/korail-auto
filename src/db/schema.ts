import {
  boolean,
  index,
  int,
  mysqlEnum,
  mysqlTable,
  serial,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";

export const users = mysqlTable("users", {
  id: serial("id").primaryKey(),
  openId: varchar("open_id", { length: 128 }).notNull().unique(),
  name: varchar("name", { length: 128 }),
  email: varchar("email", { length: 320 }),
  role: mysqlEnum("role", ["user", "admin"]).notNull().default("user"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow(),
});

export const watchRequests = mysqlTable(
  "watch_requests",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    userId: int("user_id").notNull(),
    departureStationCode: varchar("departure_station_code", { length: 16 }).notNull(),
    arrivalStationCode: varchar("arrival_station_code", { length: 16 }).notNull(),
    departureDate: varchar("departure_date", { length: 10 }).notNull(),
    timeFrom: varchar("time_from", { length: 5 }).notNull(),
    timeTo: varchar("time_to", { length: 5 }).notNull(),
    passengerCount: int("passenger_count").notNull().default(1),
    seatType: mysqlEnum("seat_type", ["standard", "first", "any"]).notNull().default("any"),
    status: mysqlEnum("status", ["active", "paused", "completed", "cancelled"]).notNull().default("active"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow(),
  },
  (table) => ({
    userStatusIdx: index("watch_requests_user_status_idx").on(table.userId, table.status),
    searchIdx: index("watch_requests_search_idx").on(
      table.departureStationCode,
      table.arrivalStationCode,
      table.departureDate,
    ),
  }),
);

export const watchJobs = mysqlTable(
  "watch_jobs",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    watchRequestId: varchar("watch_request_id", { length: 36 }).notNull(),
    status: mysqlEnum("status", ["queued", "polling", "idle", "failed", "stopped"]).notNull().default("queued"),
    lastPolledAt: timestamp("last_polled_at"),
    nextPollAt: timestamp("next_poll_at"),
    pollCount: int("poll_count").notNull().default(0),
    lastError: varchar("last_error", { length: 1024 }),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow(),
  },
  (table) => ({
    requestIdx: index("watch_jobs_request_idx").on(table.watchRequestId),
    nextPollIdx: index("watch_jobs_next_poll_idx").on(table.nextPollAt),
  }),
);

export const seatAvailabilityEvents = mysqlTable(
  "seat_availability_events",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    watchRequestId: varchar("watch_request_id", { length: 36 }).notNull(),
    trainNo: varchar("train_no", { length: 32 }).notNull(),
    departureTime: varchar("departure_time", { length: 5 }).notNull(),
    arrivalTime: varchar("arrival_time", { length: 5 }).notNull(),
    seatType: mysqlEnum("seat_type", ["standard", "first"]).notNull(),
    available: boolean("available").notNull().default(true),
    detectedAt: timestamp("detected_at").notNull().defaultNow(),
  },
  (table) => ({
    requestDetectedIdx: index("seat_events_request_detected_idx").on(table.watchRequestId, table.detectedAt),
  }),
);

export const userDevices = mysqlTable(
  "user_devices",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    userId: int("user_id").notNull(),
    pushToken: varchar("push_token", { length: 512 }).notNull(),
    platform: mysqlEnum("platform", ["ios", "android", "web"]).notNull(),
    enabled: boolean("enabled").notNull().default(true),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    updatedAt: timestamp("updated_at").notNull().defaultNow().onUpdateNow(),
  },
  (table) => ({
    userEnabledIdx: index("user_devices_user_enabled_idx").on(table.userId, table.enabled),
  }),
);

export const notificationLogs = mysqlTable(
  "notification_logs",
  {
    id: varchar("id", { length: 36 }).primaryKey(),
    userId: int("user_id").notNull(),
    watchRequestId: varchar("watch_request_id", { length: 36 }).notNull(),
    seatAvailabilityEventId: varchar("seat_availability_event_id", { length: 36 }),
    title: varchar("title", { length: 128 }).notNull(),
    body: varchar("body", { length: 512 }).notNull(),
    deliveryStatus: mysqlEnum("delivery_status", ["queued", "sent", "failed"]).notNull().default("queued"),
    createdAt: timestamp("created_at").notNull().defaultNow(),
    sentAt: timestamp("sent_at"),
  },
  (table) => ({
    userCreatedIdx: index("notification_logs_user_created_idx").on(table.userId, table.createdAt),
  }),
);
