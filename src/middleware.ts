import { NextResponse, type NextRequest } from "next/server";
import site from "@/data/site.json";

/**
 * Invite-only mode (site.json "inviteOnly"): hides the public site so only the private
 * invite link works. Nothing is deleted; flip the flag to false to bring everything back.
 *
 * Only /invite/<token> (the digital invitation; its own token check still applies) is
 * reachable. Everything else, admin included, redirects to our wedding website on
 * The Knot (invitePage.websiteUrl), and API routes return 404. To use the admin again,
 * set inviteOnly to false.
 */
function isAllowed(pathname: string): boolean {
  return pathname.startsWith("/invite/");
}

export function middleware(request: NextRequest) {
  if (!site.inviteOnly) return NextResponse.next();

  const { pathname } = request.nextUrl;
  if (isAllowed(pathname)) return NextResponse.next();

  if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const target = site.invitePage.websiteUrl?.trim();
  if (target && /^https?:\/\//i.test(target)) {
    // Temporary redirect, so browsers don't remember it if the site comes back.
    return NextResponse.redirect(target, 307);
  }
  return new NextResponse("Not found", { status: 404 });
}

export const config = {
  // Skip Next's own files, dev tooling and static images (the invite page needs them).
  matcher: ["/((?!_next/|__nextjs|images/|favicon\\.ico).*)"],
};
