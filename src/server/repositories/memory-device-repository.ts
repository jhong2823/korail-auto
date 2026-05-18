import { randomUUID } from "node:crypto";

import type { DeviceRepository, RegisterDeviceInput, UserDeviceRecord } from "./device-repository.js";

export class MemoryDeviceRepository implements DeviceRepository {
  private readonly devices = new Map<string, UserDeviceRecord>();

  async registerDevice(input: RegisterDeviceInput): Promise<UserDeviceRecord> {
    const existingDevice = [...this.devices.values()].find(
      (device) => device.userId === input.userId && device.pushToken === input.pushToken,
    );
    const now = new Date();

    if (existingDevice) {
      const updatedDevice: UserDeviceRecord = {
        ...existingDevice,
        platform: input.platform,
        enabled: true,
        updatedAt: now,
      };

      this.devices.set(existingDevice.id, updatedDevice);
      return updatedDevice;
    }

    const device: UserDeviceRecord = {
      id: randomUUID(),
      enabled: true,
      createdAt: now,
      updatedAt: now,
      ...input,
    };

    this.devices.set(device.id, device);
    return device;
  }

  async listDevices(userId: number): Promise<UserDeviceRecord[]> {
    return [...this.devices.values()]
      .filter((device) => device.userId === userId)
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  }

  async disableDevice(userId: number, id: string): Promise<UserDeviceRecord | null> {
    const device = this.devices.get(id);

    if (!device || device.userId !== userId) {
      return null;
    }

    const updatedDevice: UserDeviceRecord = {
      ...device,
      enabled: false,
      updatedAt: new Date(),
    };

    this.devices.set(id, updatedDevice);
    return updatedDevice;
  }
}
