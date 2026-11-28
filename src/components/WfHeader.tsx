"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV = [
  { href: "/", label: "Home" },
  { href: "/details", label: "Details" },
  { href: "/travel", label: "Travel" },
  { href: "/registry", label: "Registry" },
];

/** Header for the public pages: script names, page links, and the RSVP button. */
export function WfHeader({
  coupleNames,
  rsvpHref,
  scriptClass,
}: {
  coupleNames: string;
  rsvpHref: string;
  scriptClass: string;
}) {
  const pathname = usePathname();
  const external = /^https?:\/\//i.test(rsvpHref);

  return (
    <header className="wf-header">
      <Link href="/" className={`wf-header-brand ${scriptClass}`}>
        {coupleNames}
      </Link>
      <nav className="wf-nav" aria-label="Main">
        {NAV.map(({ href, label }) => {
          const active = href === "/" ? pathname === "/" : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={`wf-nav-link${active ? " is-active" : ""}`}
              aria-current={active ? "page" : undefined}
            >
              {label}
            </Link>
          );
        })}
        {external ? (
          <a
            href={rsvpHref}
            className="wf-btn wf-btn-solid wf-nav-rsvp"
            target="_blank"
            rel="noopener noreferrer"
          >
            RSVP
          </a>
        ) : (
          <Link href={rsvpHref} className="wf-btn wf-btn-solid wf-nav-rsvp">
            RSVP
          </Link>
        )}
      </nav>
    </header>
  );
}
