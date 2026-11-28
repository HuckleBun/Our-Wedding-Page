import type { Metadata } from "next";
import { WfPageHero } from "@/components/WfPageHero";
import { getSite } from "@/lib/site";

export const metadata: Metadata = { title: "Travel & Stay · Micah & Emily" };

type Hotel = { name: string; address?: string; distance?: string; block?: string; url?: string };
type Favorite = { label: string; name: string; note?: string };

export default function TravelPage() {
  const { travel } = getSite();
  const hotels = travel.hotels as Hotel[];
  const favorites = travel.favorites as Favorite[];

  return (
    <>
      <WfPageHero title="Travel & Stay" lead={travel.lead} />

      <section className="wf-section wf-wide">
        <div className="wf-heading">
          <p className="wf-eyebrow">Getting here</p>
          <h2 className="wf-h2">By air or by car</h2>
        </div>
        <div className="wf-grid wf-grid-2">
          <div className="wf-card">
            <p className="wf-eyebrow">Flying in</p>
            <h3 className="wf-card-h">{travel.airport.title}</h3>
            <p className="wf-body">{travel.airport.body}</p>
          </div>
          <div className="wf-card">
            <p className="wf-eyebrow">Driving</p>
            <h3 className="wf-card-h">{travel.driving.title}</h3>
            <p className="wf-body">{travel.driving.body || "Parking and directions coming soon."}</p>
          </div>
        </div>
      </section>

      <section className="wf-band">
        <div className="wf-section wf-wide">
          <div className="wf-heading">
            <p className="wf-eyebrow">Where to stay</p>
            <h2 className="wf-h2">Hotels</h2>
          </div>
          {hotels.length ? (
            <div className="wf-grid wf-grid-2">
              {hotels.map((hotel) => (
                <div key={hotel.name} className="wf-card wf-card-center">
                  <h3 className="wf-card-h">{hotel.name}</h3>
                  {hotel.address || hotel.distance ? (
                    <p className="wf-card-note">
                      {[hotel.address, hotel.distance].filter(Boolean).join(" · ")}
                    </p>
                  ) : null}
                  {hotel.block ? <p className="wf-small">{hotel.block}</p> : null}
                  {hotel.url ? (
                    <a
                      href={hotel.url}
                      className="wf-btn wf-btn-ghost"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Book a room
                    </a>
                  ) : null}
                </div>
              ))}
            </div>
          ) : (
            <p className="wf-body-lg wf-italic wf-center">Hotel recommendations coming soon.</p>
          )}
        </div>
      </section>

      {favorites.length ? (
        <section className="wf-section wf-wide">
          <div className="wf-heading">
            <p className="wf-eyebrow">While you’re here</p>
            <h2 className="wf-h2">A few of our favorites</h2>
          </div>
          <div className="wf-grid">
            {favorites.map((fav) => (
              <div key={fav.name} className="wf-fav">
                <p className="wf-eyebrow">{fav.label}</p>
                <p className="wf-schedule-title">{fav.name}</p>
                {fav.note ? <p className="wf-card-note">{fav.note}</p> : null}
              </div>
            ))}
          </div>
        </section>
      ) : null}
    </>
  );
}
