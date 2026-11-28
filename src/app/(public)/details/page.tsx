import type { Metadata } from "next";
import { WfPageHero } from "@/components/WfPageHero";
import { getSite } from "@/lib/site";

export const metadata: Metadata = { title: "Details · Micah & Emily" };

type ScheduleItem = { time: string; title: string; note: string };
type FaqItem = { question: string; answer: string };

function upperDate(isoDate: string) {
  const d = new Date(`${isoDate}T12:00:00Z`);
  const part = (opts: Intl.DateTimeFormatOptions) =>
    d.toLocaleDateString("en-US", { ...opts, timeZone: "UTC" });
  return `${part({ weekday: "long" })} · ${part({ month: "long", day: "numeric" })} · ${part({ year: "numeric" })}`;
}

export default function DetailsPage() {
  const site = getSite();
  const { details, venue, home } = site;
  const schedule = details.schedule as ScheduleItem[];
  const faq = (details.faq as FaqItem[]).filter((f) => f.answer.trim());
  const mapsQuery = [venue.name, venue.address, venue.city].filter(Boolean).join(", ");
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsQuery)}`;

  return (
    <>
      <WfPageHero title="The Details" lead={details.lead} />

      <section className="wf-section wf-medium">
        <div className="wf-heading">
          <p className="wf-eyebrow">{upperDate(site.weddingDate)}</p>
          <h2 className="wf-h2">Schedule</h2>
        </div>
        <ol className="wf-schedule">
          {schedule.map((item) => (
            <li key={item.title} className="wf-schedule-row">
              <p className="wf-schedule-time">{item.time || "TBA"}</p>
              <div>
                <p className="wf-schedule-title">{item.title}</p>
                {item.note ? <p className="wf-card-note">{item.note}</p> : null}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="wf-band">
        <div className="wf-section wf-wide">
          <div className="wf-grid wf-grid-2">
            <div className="wf-card">
              <p className="wf-eyebrow">The venue</p>
              <h2 className="wf-card-h">{venue.name || "To be announced"}</h2>
              <p className="wf-body">
                {venue.address ? (
                  <>
                    {venue.address}
                    <br />
                  </>
                ) : null}
                {venue.cityLong}
              </p>
              <a
                href={mapsUrl}
                className="wf-btn wf-btn-ghost wf-btn-start"
                target="_blank"
                rel="noopener noreferrer"
              >
                Get directions
              </a>
            </div>
            <div className="wf-card">
              <p className="wf-eyebrow">Attire</p>
              <h2 className="wf-card-h">{home.attire.title || "To be announced"}</h2>
              <p className="wf-body">{home.attire.body || "Dress code coming soon."}</p>
            </div>
          </div>
        </div>
      </section>

      {faq.length ? (
        <section className="wf-section wf-medium">
          <div className="wf-heading">
            <p className="wf-eyebrow">Good to know</p>
            <h2 className="wf-h2">Questions &amp; answers</h2>
          </div>
          <div className="wf-faq">
            {faq.map((item, i) => (
              <details key={item.question} open={i === 0}>
                <summary>{item.question}</summary>
                <p className="wf-body">{item.answer}</p>
              </details>
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}
