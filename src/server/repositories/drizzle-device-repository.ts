import { randomUUID } from "node:crypto";

import { and, desc, eq } from "drizzle-orm";

import { db } from "../../db/client.js";
import { userDevices } from "../../db/schema.js";
import type { DeviceRepository, RegisterDeviceInput, UserDeviceRecord } from "./device-repository.js";

export class DrizzleDeviceRepository implements DeviceRepository {
  async registerDevice(input: RegisterDeviceInput): Promise<UserDeviceRecord> {
    const [existingDevice] = await db
      .select()
      .from(userDevices)
      .where(and(eq(userDevices.userId, input.userId), eq(userDevices.pushToken, input.pushToken)))
      .limit(1);
    const now = new Date();

    if (existingDevice) {
      await db
        .update(userDevices)
        .set({ platform: input.platform, enabled: true, updatedAt: now })
        .where(eq(userDevices.id, existingDevice.id));

      return {
        ...existingDevice,
        platform: input.platform,
        enabled: true,
        updatedAt: now,
      };
    }

    const device: UserDeviceRecord = {
      id: randomUUID(),
      enabled: true,
      createdAt: now,
      updatedAt: now,
      ...input,
    };

    await db.insert(userDevices).values(device);
    return device;
  }

  async listDevices(userId: number): Promise<UserDeviceRecord[]> {
    return db
      .select()
      .from(userDevices)
      .where(eq(userDevices.userId, userId))
      .orderBy(desc(userDevices.updatedAt));
  }

  async disableDevice(userId: number, id: string): Promise<UserDeviceRecord | null> {
    await db
      .update(userDevices)
      .set({ enabled: false, updatedAt: new Date() })
      .where(and(eq(userDevices.userId, userId), eq(userDevices.id, id)));

    const [device] = await db
      .select()
      .from(userDevices)
      .where(and(eq(userDevices.userId, userId), eq(userDevices.id, id)))
      .limit(1);

    return device ?? null;
  }
}
