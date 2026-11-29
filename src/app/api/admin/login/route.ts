import { NextResponse } from "next/server";
import { isAdminPassword, setAdminSession } from "@/lib/auth";
import { clientIp, rateLimit } from "@/lib/rate-limit";

// Limits password guessing: a handful of tries per IP, then a 15-minute lockout.
const ATTEMPTS_PER_WINDOW = 8;
const WINDOW_MS = 15 * 60 * 1000;
const FAILURE_DELAY_MS = 800;

export async function POST(request: Request) {
  if (!rateLimit(`admin-login:${clientIp(request)}`, ATTEMPTS_PER_WINDOW, WINDOW_MS)) {
    return NextResponse.json(
      { error: "Too many sign-in attempts. Please wait 15 minutes and try again." },
      { status: 429 }
    );
  }

  try {
    const { password } = await request.json();
    if (!isAdminPassword(String(password || ""))) {
      // Slow down repeated guesses.
      await new Promise((resolve) => setTimeout(resolve, FAILURE_DELAY_MS));
      console.warn(`Failed admin sign-in from ${clientIp(request)}`);
      return NextResponse.json({ error: "Invalid password" }, { status: 401 });
    }
    await setAdminSession();
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Login failed" }, { status: 500 });
  }
}
