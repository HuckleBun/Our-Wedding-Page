"use client";

import { US_STATES, type AddressDraft } from "@/lib/address";

type AddressFieldsProps = {
  idPrefix: string;
  value: AddressDraft;
  onChange: (next: AddressDraft) => void;
  /** Guests must fill it in; the admin form can leave it blank. */
  required: boolean;
};

/** Street / city / state / ZIP inputs, with an "outside the US" switch. */
export function AddressFields({ idPrefix, value, onChange, required }: AddressFieldsProps) {
  const set = (patch: Partial<AddressDraft>) => onChange({ ...value, ...patch });
  const id = (name: string) => `${idPrefix}${name}`;

  return (
    <div className="address-fields">
      <div className="field">
        <label htmlFor={id("Line1")}>Street address</label>
        <input
          id={id("Line1")}
          value={value.line1}
          onChange={(e) => set({ line1: e.target.value })}
          required={required}
          autoComplete="address-line1"
          maxLength={120}
        />
      </div>
      <div className="field">
        <label htmlFor={id("Line2")}>Apartment, suite, etc. (optional)</label>
        <input
          id={id("Line2")}
          value={value.line2}
          onChange={(e) => set({ line2: e.target.value })}
          autoComplete="address-line2"
          maxLength={120}
        />
      </div>
      <div className="address-row">
        <div className="field address-city">
          <label htmlFor={id("City")}>City</label>
          <input
            id={id("City")}
            value={value.city}
            onChange={(e) => set({ city: e.target.value })}
            required={required}
            autoComplete="address-level2"
            maxLength={120}
          />
        </div>
        {value.international ? (
          <div className="field address-state">
            <label htmlFor={id("Region")}>State / province</label>
            <input
              id={id("Region")}
              value={value.state}
              onChange={(e) => set({ state: e.target.value })}
              autoComplete="address-level1"
              maxLength={120}
            />
          </div>
        ) : (
          <div className="field address-state">
            <label htmlFor={id("State")}>State</label>
            <select
              id={id("State")}
              value={value.state}
              onChange={(e) => set({ state: e.target.value })}
              required={required}
              autoComplete="address-level1"
            >
              <option value="">Choose…</option>
              {US_STATES.map(([code, name]) => (
                <option key={code} value={code}>
                  {name}
                </option>
              ))}
            </select>
          </div>
        )}
        <div className="field address-zip">
          <label htmlFor={id("Zip")}>{value.international ? "Postal code" : "ZIP code"}</label>
          <input
            id={id("Zip")}
            value={value.postalCode}
            onChange={(e) => set({ postalCode: e.target.value })}
            required={required && !value.international}
            autoComplete="postal-code"
            inputMode={value.international ? "text" : "numeric"}
            maxLength={value.international ? 20 : 10}
          />
        </div>
      </div>
      {value.international ? (
        <div className="field">
          <label htmlFor={id("Country")}>Country</label>
          <input
            id={id("Country")}
            value={value.country}
            onChange={(e) => set({ country: e.target.value })}
            required={required}
            autoComplete="country-name"
            maxLength={120}
          />
        </div>
      ) : null}
      <label className="address-intl">
        <input
          type="checkbox"
          checked={value.international}
          onChange={(e) => set({ international: e.target.checked, state: "", postalCode: "" })}
        />
        I live outside the US
      </label>
    </div>
  );
}
