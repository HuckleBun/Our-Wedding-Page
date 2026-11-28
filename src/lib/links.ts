import { getSite } from "@/lib/site";

export const isExternalUrl = (href: string) => /^https?:\/\//i.test(href);

/** Where guests RSVP: the external link in site.json (The Knot) if set, else this site's /rsvp. */
export function getRsvpHref(): string {
  return getSite().invitePage.rsvpUrl?.trim() || "/rsvp";
}
