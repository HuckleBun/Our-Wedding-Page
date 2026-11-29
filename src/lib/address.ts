/** Mailing addresses for thank-you cards (one per household). */

export const US = "United States";

export type MailingAddress = {
  line1: string;
  line2: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
};

/** US states, DC, territories and military "states", as [code, name]. */
export const US_STATES: [string, string][] = [
  ["AL", "Alabama"], ["AK", "Alaska"], ["AZ", "Arizona"], ["AR", "Arkansas"],
  ["CA", "California"], ["CO", "Colorado"], ["CT", "Connecticut"], ["DE", "Delaware"],
  ["DC", "District of Columbia"], ["FL", "Florida"], ["GA", "Georgia"], ["HI", "Hawaii"],
  ["ID", "Idaho"], ["IL", "Illinois"], ["IN", "Indiana"], ["IA", "Iowa"],
  ["KS", "Kansas"], ["KY", "Kentucky"], ["LA", "Louisiana"], ["ME", "Maine"],
  ["MD", "Maryland"], ["MA", "Massachusetts"], ["MI", "Michigan"], ["MN", "Minnesota"],
  ["MS", "Mississippi"], ["MO", "Missouri"], ["MT", "Montana"], ["NE", "Nebraska"],
  ["NV", "Nevada"], ["NH", "New Hampshire"], ["NJ", "New Jersey"], ["NM", "New Mexico"],
  ["NY", "New York"], ["NC", "North Carolina"], ["ND", "North Dakota"], ["OH", "Ohio"],
  ["OK", "Oklahoma"], ["OR", "Oregon"], ["PA", "Pennsylvania"], ["RI", "Rhode Island"],
  ["SC", "South Carolina"], ["SD", "South Dakota"], ["TN", "Tennessee"], ["TX", "Texas"],
  ["UT", "Utah"], ["VT", "Vermont"], ["VA", "Virginia"], ["WA", "Washington"],
  ["WV", "West Virginia"], ["WI", "Wisconsin"], ["WY", "Wyoming"],
  ["AS", "American Samoa"], ["GU", "Guam"], ["MP", "Northern Mariana Islands"],
  ["PR", "Puerto Rico"], ["VI", "U.S. Virgin Islands"],
  ["AA", "Armed Forces Americas"], ["AE", "Armed Forces Europe"], ["AP", "Armed Forces Pacific"],
];

const STATE_CODES = new Set(US_STATES.map(([code]) => code));
const ZIP_RE = /^\d{5}(-\d{4})?$/;
const MAX_FIELD = 120;

/** Form shape used by the RSVP and admin forms (all strings, blank = empty). */
export type AddressDraft = {
  line1: string;
  line2: string;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  international: boolean;
};

export function emptyAddressDraft(): AddressDraft {
  return { line1: "", line2: "", city: "", state: "", postalCode: "", country: "", international: false };
}

function clean(value: unknown): string {
  return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, MAX_FIELD);
}

/**
 * Validates an address from a form. Returns null when every field is blank (the caller
 * decides whether that's allowed), or an error message for a partial / invalid address.
 */
export function parseAddress(
  raw: unknown
): { ok: true; value: MailingAddress | null } | { ok: false; error: string } {
  if (raw == null) return { ok: true, value: null };
  if (typeof raw !== "object") return { ok: false, error: "Please enter your mailing address." };
  const entry = raw as Record<string, unknown>;

  const international = entry.international === true;
  const line1 = clean(entry.line1);
  const line2 = clean(entry.line2) || null;
  const city = clean(entry.city);
  let state = clean(entry.state);
  let postalCode = clean(entry.postalCode);
  const country = international ? clean(entry.country) : US;

  const blank = !line1 && !line2 && !city && !state && !postalCode && (!international || !country);
  if (blank) return { ok: true, value: null };

  if (!line1 || !city) {
    return { ok: false, error: "Please enter your full mailing address: street and city." };
  }

  if (international) {
    if (!country) return { ok: false, error: "Please enter the country for your address." };
    if (country.toLowerCase().replace(/[^a-z]/g, "") === "unitedstates" || country.toUpperCase() === "USA") {
      return { ok: false, error: "For a US address, uncheck “I live outside the US.”" };
    }
  } else {
    state = state.toUpperCase();
    if (!STATE_CODES.has(state)) return { ok: false, error: "Please choose your state." };
    postalCode = postalCode.replace(/\s/g, "");
    if (/^\d{9}$/.test(postalCode)) postalCode = `${postalCode.slice(0, 5)}-${postalCode.slice(5)}`;
    if (!ZIP_RE.test(postalCode)) {
      return { ok: false, error: "Please enter a 5-digit ZIP code." };
    }
  }

  return { ok: true, value: { line1, line2, city, state, postalCode, country } };
}

/** Database columns for an address (all null clears it). */
export function addressColumns(address: MailingAddress | null) {
  return {
    addressLine1: address?.line1 ?? null,
    addressLine2: address?.line2 ?? null,
    city: address?.city ?? null,
    state: address?.state || null,
    postalCode: address?.postalCode || null,
    country: address?.country ?? null,
  };
}

type AddressRow = {
  addressLine1: string | null;
  addressLine2: string | null;
  city: string | null;
  state: string | null;
  postalCode: string | null;
  country: string | null;
};

export function addressFromRow(row: AddressRow): MailingAddress | null {
  if (!row.addressLine1 || !row.city) return null;
  return {
    line1: row.addressLine1,
    line2: row.addressLine2,
    city: row.city,
    state: row.state ?? "",
    postalCode: row.postalCode ?? "",
    country: row.country || US,
  };
}

export function draftFromAddress(address: MailingAddress | null): AddressDraft {
  if (!address) return emptyAddressDraft();
  const international = address.country !== US;
  return {
    line1: address.line1,
    line2: address.line2 ?? "",
    city: address.city,
    state: address.state,
    postalCode: address.postalCode,
    country: international ? address.country : "",
    international,
  };
}

/** Envelope lines: ["123 Main St", "Apt 4", "Gardner, KS 66030"] (+ country if not US). */
export function addressLines(address: MailingAddress): string[] {
  const cityLine = [address.city, [address.state, address.postalCode].filter(Boolean).join(" ")]
    .filter(Boolean)
    .join(", ");
  return [
    address.line1,
    ...(address.line2 ? [address.line2] : []),
    cityLine,
    ...(address.country !== US ? [address.country] : []),
  ];
}

/** Short hint shown to a returning guest: "Gardner, KS" (no street). */
export function addressHint(address: MailingAddress): string {
  return address.country === US
    ? `${address.city}, ${address.state}`
    : [address.city, address.country].join(", ");
}
