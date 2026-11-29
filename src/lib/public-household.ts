import { addressFromRow, addressHint } from "@/lib/address";
import {
  invitedGuests,
  plusOneGuests,
  type HouseholdWithGuests,
} from "@/lib/households";

/** What a guest sees about their own household after looking up their name. */
export function toPublicHousehold(household: HouseholdWithGuests) {
  return {
    id: household.id,
    name: household.name,
    plusOnes: household.plusOnes,
    responded: Boolean(household.respondedAt),
    message: household.message,
    /**
     * Only a city/state hint, never the street: anyone who knows a guest's name can
     * look up the household, so the full address stays private.
     */
    addressHint: (() => {
      const a = addressFromRow(household);
      return a ? addressHint(a) : null;
    })(),
    guests: invitedGuests(household).map((g) => ({
      id: g.id,
      firstName: g.firstName,
      lastName: g.lastName,
      attending: g.attending,
      dietary: g.dietary ?? "",
    })),
    plusOneGuests: plusOneGuests(household).map((g) => ({
      firstName: g.firstName,
      lastName: g.lastName,
      dietary: g.dietary ?? "",
    })),
  };
}

export type PublicHousehold = ReturnType<typeof toPublicHousehold>;
