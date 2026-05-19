import { MockAvailabilityProvider, type AvailabilityProvider } from "./availability-provider.js";
import { KorailMobileAvailabilityProvider } from "./korail-mobile-availability-provider.js";

export function createAvailabilityProvider(): AvailabilityProvider {
  if (process.env.AVAILABILITY_PROVIDER === "korail-mobile") {
    return new KorailMobileAvailabilityProvider();
  }

  return new MockAvailabilityProvider();
}
