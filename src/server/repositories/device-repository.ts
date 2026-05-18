export type DevicePlatform = "ios" | "android" | "web";

export type UserDeviceRecord = {
  id: string;
  userId: number;
  pushToken: string;
  platform: DevicePlatform;
  enabled: boolean;
  createdAt: Date;
  updatedAt: Date;
};

export type RegisterDeviceInput = {
  userId: number;
  pushToken: string;
  platform: DevicePlatform;
};

export interface DeviceRepository {
  registerDevice(input: RegisterDeviceInput): Promise<UserDeviceRecord>;
  listDevices(userId: number): Promise<UserDeviceRecord[]>;
  disableDevice(userId: number, id: string): Promise<UserDeviceRecord | null>;
}
