import { NextResponse } from "next/server";
import { findHouseholdsByQuery } from "@/lib/households";
import { toPublicHousehold } from "@/lib/public-household";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const LOOKUPS_PER_WINDOW = 15;
const WINDOW_MS = 10 * 60 * 1000;

export async function POST(request: Request) {
  if (!rateLimit(`lookup:${clientIp(request)}`, LOOKUPS_PER_WINDOW, WINDOW_MS)) {
    return NextResponse.json(
      { error: "Too many lookups. Please wait a few minutes and try again." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const query = String(body.query ?? `${body.firstName ?? ""} ${body.lastName ?? ""}`)
      .trim()
      .slice(0, 120);

    if (!query) {
      return NextResponse.json(
        { error: "Please enter your full name or your party’s name." },
        { status: 400 }
      );
    }

    const households = await findHouseholdsByQuery(query);
    if (households.length === 0) {
      return NextResponse.json(
        {
          error:
            "We couldn’t find that on our guest list. Try your first and last name (use your full first name, like Robert instead of Bob), or your party’s name. Reach out to us if you think something’s wrong.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({ households: households.map(toPublicHousehold) });
  } catch (err) {
    console.error("RSVP lookup error:", err);
    return NextResponse.json(
      { error: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
