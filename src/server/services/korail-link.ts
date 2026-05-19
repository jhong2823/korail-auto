import type { AvailabilitySearch } from "./availability-provider.js";

export function buildKorailTicketUrl(_search?: AvailabilitySearch): string {
  return "https://www.letskorail.com/ticket/main";
}

export function buildAdminUrl(): string {
  return process.env.PUBLIC_BASE_URL ?? "http://140.245.77.105:3000/";
}

export function buildCancelWatchUrl(watchId: string): string {
  const baseUrl = new URL(buildAdminUrl());
  baseUrl.pathname = "/actions/cancel-watch";
  baseUrl.searchParams.set("id", watchId);

  if (process.env.ADMIN_TOKEN) {
    baseUrl.searchParams.set("token", process.env.ADMIN_TOKEN);
  }

  return baseUrl.toString();
}

export function formatWatchCondition(search: AvailabilitySearch): string {
  return `${search.departureStationCode} -> ${search.arrivalStationCode}, ${search.departureDate} ${search.timeFrom}-${search.timeTo}, ${search.passengerCount} passenger(s), ${search.seatType}`;
}
