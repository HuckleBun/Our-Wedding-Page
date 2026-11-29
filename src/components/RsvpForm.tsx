"use client";

import { FormEvent, useState } from "react";
import { AddressFields } from "@/components/AddressFields";
import { emptyAddressDraft, type AddressDraft } from "@/lib/address";
import type { PublicHousehold } from "@/lib/public-household";

type Step = "lookup" | "choose" | "respond" | "done";

type PlusOneDraft = { key: string; firstName: string; lastName: string; dietary: string };

function newKey() {
  return Math.random().toString(36).slice(2);
}

async function postJson(url: string, body: unknown) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error || "Something went wrong. Please try again.");
  return json;
}

export function RsvpForm() {
  const [step, setStep] = useState<Step>("lookup");
  const [query, setQuery] = useState("");
  const [matches, setMatches] = useState<PublicHousehold[]>([]);
  const [household, setHousehold] = useState<PublicHousehold | null>(null);
  const [answers, setAnswers] = useState<Record<string, boolean | undefined>>({});
  const [plusOnes, setPlusOnes] = useState<PlusOneDraft[]>([]);
  const [dietary, setDietary] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [address, setAddress] = useState<AddressDraft>(emptyAddressDraft);
  // A returning household with an address on file keeps it unless they choose to update it.
  const [editAddress, setEditAddress] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function openHousehold(h: PublicHousehold) {
    setHousehold(h);
    setAnswers(
      Object.fromEntries(h.guests.map((g) => [g.id, g.attending ?? undefined]))
    );
    setPlusOnes(h.plusOneGuests.map((g) => ({ key: newKey(), ...g })));
    setDietary(Object.fromEntries(h.guests.map((g) => [g.id, g.dietary])));
    setMessage(h.message ?? "");
    setAddress(emptyAddressDraft());
    setEditAddress(!h.addressHint);
    setError("");
    setStep("respond");
  }

  function startOver() {
    setStep("lookup");
    setHousehold(null);
    setMatches([]);
    setError("");
  }

  async function onLookup(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const json = await postJson("/api/rsvp/lookup", { query });
      const found: PublicHousehold[] = json.households;
      if (found.length === 1) {
        openHousehold(found[0]);
      } else {
        setMatches(found);
        setStep("choose");
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!household) return;

    const unanswered = household.guests.filter((g) => answers[g.id] === undefined);
    if (unanswered.length > 0) {
      setError(
        `Please let us know whether ${unanswered.map((g) => g.firstName).join(" and ")} can attend.`
      );
      return;
    }

    setBusy(true);
    setError("");
    try {
      const json = await postJson("/api/rsvp", {
        householdId: household.id,
        lookupQuery: query,
        responses: household.guests.map((g) => ({
          guestId: g.id,
          attending: answers[g.id],
          dietary: answers[g.id] ? (dietary[g.id] ?? "").trim() : "",
        })),
        plusOneGuests: anyoneAttending
          ? plusOnes.map(({ firstName, lastName, dietary: needs }) => ({
              firstName: firstName.trim(),
              lastName: lastName.trim(),
              dietary: needs.trim(),
            }))
          : [],
        message: message.trim() || null,
        address: editAddress ? address : null,
      });
      setHousehold(json.household);
      setStep("done");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  }

  const anyoneAttending = household
    ? household.guests.some((g) => answers[g.id] === true)
    : false;

  const errorNotice = error ? <div className="notice notice-error">{error}</div> : null;

  if (step === "lookup") {
    return (
      <form className="form panel" onSubmit={onLookup}>
        <p className="rsvp-intro">
          Search for your full name or your party&apos;s name. Anyone&apos;s name in your
          party will bring up everyone on your invitation.
        </p>
        {errorNotice}
        <div className="field">
          <label htmlFor="lookupQuery">Your name or party name</label>
          <input
            id="lookupQuery"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="e.g. Jane Smith"
            required
            autoComplete="name"
          />
        </div>
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? "Searching…" : "Find my invitation"}
        </button>
      </form>
    );
  }

  if (step === "choose") {
    return (
      <div className="form panel">
        <p className="rsvp-intro">
          We found more than one invitation for that search. Which one is yours?
        </p>
        {matches.map((h) => (
          <button
            key={h.id}
            type="button"
            className="btn rsvp-choice"
            onClick={() => openHousehold(h)}
          >
            <span className="rsvp-choice-name">{h.name}</span>
            <span className="rsvp-choice-guests">
              {h.guests.map((g) => `${g.firstName} ${g.lastName}`).join(", ")}
            </span>
          </button>
        ))}
        <button type="button" className="btn btn-ghost" onClick={startOver}>
          Search again
        </button>
      </div>
    );
  }

  if (step === "done" && household) {
    const attending = [
      ...household.guests.filter((g) => g.attending),
      ...household.plusOneGuests,
    ];
    const declined = household.guests.filter((g) => g.attending === false);
    return (
      <div className="form panel rsvp-done">
        <h2 className="rsvp-household">Thank you!</h2>
        <p className="rsvp-intro">
          {attending.length > 0
            ? "We've received your RSVP and can't wait to celebrate with you."
            : "We've received your RSVP. We'll miss you!"}
        </p>
        {attending.length > 0 ? (
          <p>
            <strong>Attending:</strong>{" "}
            {attending.map((g) => `${g.firstName} ${g.lastName}`).join(", ")}
          </p>
        ) : null}
        {declined.length > 0 ? (
          <p>
            <strong>Not attending:</strong>{" "}
            {declined.map((g) => `${g.firstName} ${g.lastName}`).join(", ")}
          </p>
        ) : null}
        {attending.some((g) => g.dietary) ? (
          <p>
            <strong>Dietary needs:</strong>{" "}
            {attending
              .filter((g) => g.dietary)
              .map((g) => `${g.firstName}: ${g.dietary}`)
              .join("; ")}
          </p>
        ) : null}
        <button
          type="button"
          className="btn btn-ghost"
          onClick={() => openHousehold(household)}
        >
          Change response
        </button>
      </div>
    );
  }

  if (!household) return null;

  const canAddPlusOne = anyoneAttending && plusOnes.length < household.plusOnes;

  return (
    <form className="form panel" onSubmit={onSubmit}>
      <h2 className="rsvp-household">{household.name}</h2>
      {household.responded ? (
        <div className="notice">
          You&apos;ve already responded. Make any changes below and submit again.
        </div>
      ) : null}
      {errorNotice}

      {household.guests.map((guest) => (
        <fieldset key={guest.id} className="rsvp-guest">
          <legend className="rsvp-guest-name">
            {guest.firstName} {guest.lastName}
          </legend>
          <div className="radio-row">
            <label>
              <input
                type="radio"
                name={`attending_${guest.id}`}
                checked={answers[guest.id] === true}
                onChange={() => setAnswers({ ...answers, [guest.id]: true })}
              />
              Joyfully accepts
            </label>
            <label>
              <input
                type="radio"
                name={`attending_${guest.id}`}
                checked={answers[guest.id] === false}
                onChange={() => setAnswers({ ...answers, [guest.id]: false })}
              />
              Regretfully declines
            </label>
          </div>
          {answers[guest.id] === true ? (
            <div className="field rsvp-dietary">
              <label htmlFor={`dietary_${guest.id}`}>
                Dietary restrictions or allergies (optional)
              </label>
              <input
                id={`dietary_${guest.id}`}
                value={dietary[guest.id] ?? ""}
                onChange={(e) => setDietary({ ...dietary, [guest.id]: e.target.value })}
                placeholder="e.g. vegetarian, gluten-free, nut allergy"
                maxLength={200}
                autoComplete="off"
              />
            </div>
          ) : null}
        </fieldset>
      ))}

      {household.plusOnes > 0 && anyoneAttending ? (
        <div className="rsvp-plus-ones">
          <p className="rsvp-plus-ones-note">
            Your invitation includes{" "}
            {household.plusOnes === 1 ? "a guest" : `up to ${household.plusOnes} guests`}.
          </p>
          {plusOnes.map((p, index) => (
            <fieldset key={p.key} className="guest-group">
              <legend className="guest-group-legend">
                <span>Guest {household.plusOnes > 1 ? index + 1 : ""}</span>
                <button
                  type="button"
                  className="btn btn-ghost guest-remove"
                  onClick={() => setPlusOnes(plusOnes.filter((x) => x.key !== p.key))}
                >
                  Remove
                </button>
              </legend>
              <div className="field">
                <label htmlFor={`plusFirst_${p.key}`}>First name</label>
                <input
                  id={`plusFirst_${p.key}`}
                  value={p.firstName}
                  onChange={(e) =>
                    setPlusOnes(
                      plusOnes.map((x) =>
                        x.key === p.key ? { ...x, firstName: e.target.value } : x
                      )
                    )
                  }
                  required
                  autoComplete="off"
                />
              </div>
              <div className="field">
                <label htmlFor={`plusLast_${p.key}`}>Last name</label>
                <input
                  id={`plusLast_${p.key}`}
                  value={p.lastName}
                  onChange={(e) =>
                    setPlusOnes(
                      plusOnes.map((x) =>
                        x.key === p.key ? { ...x, lastName: e.target.value } : x
                      )
                    )
                  }
                  required
                  autoComplete="off"
                />
              </div>
              <div className="field">
                <label htmlFor={`plusDietary_${p.key}`}>
                  Dietary restrictions or allergies (optional)
                </label>
                <input
                  id={`plusDietary_${p.key}`}
                  value={p.dietary}
                  onChange={(e) =>
                    setPlusOnes(
                      plusOnes.map((x) =>
                        x.key === p.key ? { ...x, dietary: e.target.value } : x
                      )
                    )
                  }
                  placeholder="e.g. vegetarian, gluten-free, nut allergy"
                  maxLength={200}
                  autoComplete="off"
                />
              </div>
            </fieldset>
          ))}
          {canAddPlusOne ? (
            <button
              type="button"
              className="btn btn-ghost add-guest-btn"
              onClick={() =>
                setPlusOnes([
                  ...plusOnes,
                  { key: newKey(), firstName: "", lastName: "", dietary: "" },
                ])
              }
            >
              Add a guest
            </button>
          ) : null}
        </div>
      ) : null}

      <fieldset className="rsvp-address">
        <legend className="rsvp-address-title">Mailing address</legend>
        <p className="rsvp-address-note">
          So we can send you a thank-you note. We&apos;ll only use it for that.
        </p>
        {editAddress ? (
          <>
            <AddressFields
              idPrefix="rsvpAddr"
              value={address}
              onChange={setAddress}
              required
            />
            {household.addressHint ? (
              <button
                type="button"
                className="btn btn-ghost rsvp-address-toggle"
                onClick={() => setEditAddress(false)}
              >
                Keep the address we have
              </button>
            ) : null}
          </>
        ) : (
          <div className="rsvp-address-onfile">
            <span>
              We have your address in <strong>{household.addressHint}</strong>.
            </span>
            <button
              type="button"
              className="btn btn-ghost rsvp-address-toggle"
              onClick={() => setEditAddress(true)}
            >
              Update it
            </button>
          </div>
        )}
      </fieldset>

      <div className="field">
        <label htmlFor="rsvpMessage">Message to the couple (optional)</label>
        <textarea
          id="rsvpMessage"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </div>

      <button type="submit" className="btn btn-primary" disabled={busy}>
        {busy ? "Submitting…" : household.responded ? "Update RSVP" : "Submit RSVP"}
      </button>
      <button type="button" className="btn btn-ghost" onClick={startOver}>
        Not you? Search again
      </button>
    </form>
  );
}
