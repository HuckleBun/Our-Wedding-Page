import { WfHeader } from "@/components/WfHeader";
import { scriptFont } from "@/lib/fonts";
import { getRsvpHref } from "@/lib/links";
import { getSite } from "@/lib/site";

/** "2027-05-15" -> "05 · 15 · 2027" for the footer. */
function dottedDate(isoDate: string) {
  const [y, m, d] = isoDate.split("-");
  return `${m} · ${d} · ${y}`;
}

/** Layout for the public pages (wine floral theme). Admin pages use the (site) layout. */
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  const site = getSite();

  return (
    <div className="wf-site">
      <WfHeader
        coupleNames={site.coupleNames}
        rsvpHref={getRsvpHref()}
        scriptClass={scriptFont.className}
      />
      <main className="wf-main">{children}</main>
      <footer className="wf-footer">
        <p className={`wf-footer-mark ${scriptFont.className}`}>
          {site.coupleNames
            .split("&")
            .map((n) => n.trim().charAt(0))
            .join(" & ")}
        </p>
        <p className="wf-eyebrow">
          {dottedDate(site.weddingDate)} — {site.venue.cityLong}
        </p>
      </footer>
    </div>
  );
}
