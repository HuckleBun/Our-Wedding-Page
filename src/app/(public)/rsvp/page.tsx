import type { Metadata } from "next";
import { RsvpForm } from "@/components/RsvpForm";
import { WfPageHero } from "@/components/WfPageHero";
import { getSite } from "@/lib/site";

export const metadata: Metadata = { title: "RSVP · Micah & Emily" };

export default function RsvpPage() {
  const site = getSite();
  const lead = site.rsvpDeadline
    ? `We can’t wait to celebrate with you. Kindly reply by ${site.rsvpDeadline}.`
    : "We can’t wait to celebrate with you. Find your invitation below to let us know if you can make it.";

  return (
    <>
      <WfPageHero title="RSVP" lead={lead} />
      <section className="wf-section wf-rsvp">
        <RsvpForm />
      </section>
    </>
  );
}
