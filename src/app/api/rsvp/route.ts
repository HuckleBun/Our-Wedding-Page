import { NextResponse } from "next/server";
import { addressColumns, addressFromRow, addressLines, parseAddress } from "@/lib/address";
import { prisma } from "@/lib/db";
import { sendRsvpEmails } from "@/lib/email";
import {
  formatGuestName,
  getHousehold,
  guestMatchingQuery,
  householdMatchesQuery,
  invitedGuests,
  isValidEmail,
  nameKey,
  normalizeEmail,
  parseGuestNames,
} from "@/lib/households";
import { toPublicHousehold } from "@/lib/public-household";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const SUBMITS_PER_WINDOW = 20;
const WINDOW_MS = 10 * 60 * 1000;
const MAX_MESSAGE_LENGTH = 2000;
const MAX_DIETARY_LENGTH = 200;

function cleanDietary(raw: unknown): string | null {
  return String(raw ?? "").replace(/\s+/g, " ").trim().slice(0, MAX_DIETARY_LENGTH) || null;
}

function badRequest(error: string) {
  return NextResponse.json({ error }, { status: 400 });
}

export async function POST(request: Request) {
  if (!rateLimit(`rsvp:${clientIp(request)}`, SUBMITS_PER_WINDOW, WINDOW_MS)) {
    return NextResponse.json(
      { error: "Too many attempts. Please wait a few minutes and try again." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const householdId = String(body.householdId || "");
    const lookupQuery = String(
      body.lookupQuery ?? `${body.lookupFirstName ?? ""} ${body.lookupLastName ?? ""}`
    )
      .trim()
      .slice(0, 120);

    const household = householdId ? await getHousehold(householdId) : null;
    // Re-check the search (a guest's full name or the party name) so a household id
    // alone can't be used to RSVP.
    if (!household || !householdMatchesQuery(household, lookupQuery)) {
      return NextResponse.json(
        { error: "We couldn't match your invitation. Please look up your name again." },
        { status: 403 }
      );
    }

    // Every invited guest needs a yes/no.
    const answers = new Map<string, boolean>();
    const dietary = new Map<string, string | null>();
    if (Array.isArray(body.responses)) {
      for (const r of body.responses) {
        if (r && typeof r === "object" && typeof r.attending === "boolean") {
          answers.set(String(r.guestId), r.attending);
          dietary.set(String(r.guestId), r.attending ? cleanDietary(r.dietary) : null);
        }
      }
    }
    const guests = invitedGuests(household);
    if (guests.some((g) => !answers.has(g.id))) {
      return badRequest("Please let us know whether each person can attend.");
    }

    const plusOnes = parseGuestNames(body.plusOneGuests, household.plusOnes);
    const plusOneDietary: (string | null)[] = Array.isArray(body.plusOneGuests)
      ? body.plusOneGuests.map((p: { dietary?: unknown } | null) => cleanDietary(p?.dietary))
      : [];
    if (plusOnes === null) {
      return badRequest(
        household.plusOnes > 0
          ? `Please enter a first and last name for each guest (up to ${household.plusOnes}).`
          : "Your invitation doesn't include additional guests."
      );
    }
    const anyoneAttending = guests.some((g) => answers.get(g.id));
    if (plusOnes.length > 0 && !anyoneAttending) {
      return badRequest("A guest can only be added if someone in your party is attending.");
    }

    // The RSVP form no longer asks for email; still accepted if a client sends one.
    const email = normalizeEmail(body.email);
    if (email && !isValidEmail(email)) {
      return badRequest("That email address doesn't look right.");
    }

    const message =
      String(body.message || "").trim().slice(0, MAX_MESSAGE_LENGTH) || null;

    // A mailing address is required (for thank-you cards). A household that already
    // gave one can leave it out to keep it, or send a new one to replace it.
    const address = parseAddress(body.address);
    if (!address.ok) return badRequest(address.error);
    if (!address.value && !addressFromRow(household)) {
      return badRequest("Please enter your mailing address so we can send you a thank-you note.");
    }

    await prisma.$transaction([
      ...guests.map((g) =>
        prisma.guest.update({
          where: { id: g.id },
          data: { attending: answers.get(g.id), dietary: dietary.get(g.id) ?? null },
        })
      ),
      prisma.guest.deleteMany({ where: { householdId, isPlusOne: true } }),
      prisma.guest.createMany({
        data: plusOnes.map((p, i) => ({
          householdId,
          firstName: p.firstName,
          lastName: p.lastName,
          nameKey: nameKey(p.firstName, p.lastName),
          isPlusOne: true,
          attending: true,
          dietary: plusOneDietary[i] ?? null,
        })),
      }),
      prisma.household.update({
        where: { id: householdId },
        data: {
          message,
          respondedAt: new Date(),
          ...(email ? { email } : {}),
          ...(address.value ? addressColumns(address.value) : {}),
        },
      }),
    ]);

    const updated = (await getHousehold(householdId))!;
    const responder = guestMatchingQuery(household, lookupQuery) ?? guests[0];

    try {
      await sendRsvpEmails({
        householdId,
        householdName: updated.name,
        responderFirstName: responder.firstName,
        responderLastName: responder.lastName,
        email: email ?? updated.email,
        attendingNames: updated.guests.filter((g) => g.attending).map(formatGuestName),
        declinedNames: updated.guests
          .filter((g) => g.attending === false)
          .map(formatGuestName),
        dietaryNeeds: updated.guests
          .filter((g) => g.attending && g.dietary)
          .map((g) => `${formatGuestName(g)}: ${g.dietary}`),
        mailingAddress: (() => {
          const a = addressFromRow(updated);
          return a ? addressLines(a) : [];
        })(),
        message,
      });
    } catch (emailErr) {
      console.error("RSVP email error:", emailErr);
    }

    return NextResponse.json({ ok: true, household: toPublicHousehold(updated) });
  } catch (err) {
    console.error("RSVP error:", err);
    return NextResponse.json(
      { error: "Failed to save RSVP. Please try again." },
      { status: 500 }
    );
  }
}
