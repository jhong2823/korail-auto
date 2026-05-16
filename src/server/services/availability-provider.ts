export type SeatType = "standard" | "first" | "any";

export type AvailabilitySearch = {
  departureStationCode: string;
  arrivalStationCode: string;
  departureDate: string;
  timeFrom: string;
  timeTo: string;
  passengerCount: number;
  seatType: SeatType;
};

export type AvailableTrain = {
  trainNo: string;
  departureTime: string;
  arrivalTime: string;
  seatType: Exclude<SeatType, "any">;
};

export interface AvailabilityProvider {
  search(search: AvailabilitySearch): Promise<AvailableTrain[]>;
}

export class MockAvailabilityProvider implements AvailabilityProvider {
  async search(search: AvailabilitySearch): Promise<AvailableTrain[]> {
    const shouldReturnDemoSeat = search.departureStationCode !== search.arrivalStationCode;

    if (!shouldReturnDemoSeat) {
      return [];
    }

    return [
      {
        trainNo: "KTX-MOCK-001",
        departureTime: search.timeFrom,
        arrivalTime: search.timeTo,
        seatType: search.seatType === "first" ? "first" : "standard",
      },
    ];
  }
}
