import Link from "next/link";
import { Countdown } from "@/components/Countdown";
import { FloralDivider } from "@/components/FloralDivider";
import { WfLink } from "@/components/WfLink";
import { scriptFont } from "@/lib/fonts";
import { getRsvpHref } from "@/lib/links";
import { getSite } from "@/lib/site";

/** "2027-05-15" -> "Saturday · May 15 · 2027" */
function longDate(isoDate: string) {
  const d = new Date(`${isoDate}T12:00:00Z`);
  const part = (opts: Intl.DateTimeFormatOptions) =>
    d.toLocaleDateString("en-US", { ...opts, timeZone: "UTC" });
  return `${part({ weekday: "long" })} · ${part({ month: "long", day: "numeric" })} · ${part({ year: "numeric" })}`;
}

function fullDate(isoDate: string) {
  return new Date(`${isoDate}T12:00:00Z`).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

export default function HomePage() {
  const site = getSite();
  const { home, venue } = site;
  const rsvpHref = getRsvpHref();
  const [first, second] = site.coupleNames.split("&").map((s) => s.trim());
  const story = home.story.body.trim();

  const cards = [
    {
      label: "Ceremony",
      title: home.ceremonyTime || "Time TBA",
      lines: [venue.name || "Venue to be announced", venue.cityLong],
    },
    { label: "Reception", title: "To follow", lines: ["Dinner, drinks, and dancing"] },
    {
      label: "Attire",
      title: home.attire.title || "To be announced",
      lines: [home.attire.body || "Dress code coming soon"],
    },
  ];

  return (
    <>
      <section className="wf-floral wf-hero">
        <div className="wf-hero-inner">
          <FloralDivider className="wf-logo wf-logo-lg" variant="black" />
          <p className={`wf-script wf-hero-script ${scriptFont.className}`}>{home.script}</p>
          <h1 className="wf-hero-names">
            <span className="wf-nowrap">{first}</span>
            {second ? (
              <>
                {" "}
                <span className="wf-nowrap">
                  <span className={`wf-hero-amp ${scriptFont.className}`}>&amp;</span> {second}
                </span>
              </>
            ) : null}
          </h1>
          <div className="wf-rule" aria-hidden="true" />
          <p className="wf-hero-date">{longDate(site.weddingDate)}</p>
          <p className="wf-eyebrow wf-hero-place">{venue.cityLong}</p>
          <div className="wf-btn-row">
            <WfLink href={rsvpHref} className="wf-btn wf-btn-solid wf-btn-lg">
              RSVP
            </WfLink>
            <Link href="/details" className="wf-btn wf-btn-ghost wf-btn-lg">
              The details
            </Link>
          </div>
          <Countdown isoDate={site.weddingDate} className="wf-countdown" />
        </div>
      </section>

      {story ? (
        <section className="wf-section wf-narrow wf-center">
          <p className="wf-eyebrow">Our story</p>
          <h2 className={`wf-script wf-section-script ${scriptFont.className}`}>
            {home.story.title}
          </h2>
          <p className="wf-body-lg">{story}</p>
          <FloralDivider className="wf-logo wf-logo-sm" variant="black" />
        </section>
      ) : null}

      <section className="wf-band">
        <div className="wf-section wf-wide">
          <div className="wf-heading">
            <p className="wf-eyebrow">The big day</p>
            <h2 className="wf-h2">{fullDate(site.weddingDate)}</h2>
          </div>
          <div className="wf-grid">
            {cards.map((card) => (
              <div key={card.label} className="wf-card wf-card-center">
                <p className="wf-eyebrow">{card.label}</p>
                <p className="wf-card-title">{card.title}</p>
                <p className="wf-card-note">
                  {card.lines.map((line, i) => (
                    <span key={i}>
                      {i > 0 ? <br /> : null}
                      {line}
                    </span>
                  ))}
                </p>
              </div>
            ))}
          </div>
          <Link href="/details" className="wf-text-link">
            See the full schedule →
          </Link>
        </div>
      </section>

      <section className="wf-floral">
        <div className="wf-section wf-narrow">
          <div className="wf-panel">
            <h2 className={`wf-script wf-section-script ${scriptFont.className}`}>
              Will you join us?
            </h2>
            <p className="wf-body-lg wf-italic">
              {site.rsvpDeadline
                ? `Kindly reply by ${site.rsvpDeadline}`
                : "We’d love to celebrate with you."}
            </p>
            <WfLink href={rsvpHref} className="wf-btn wf-btn-solid wf-btn-lg">
              RSVP
            </WfLink>
          </div>
        </div>
      </section>
    </>
  );
}
