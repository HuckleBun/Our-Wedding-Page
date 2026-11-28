import type { Metadata } from "next";
import { FloralDivider } from "@/components/FloralDivider";
import { WfPageHero } from "@/components/WfPageHero";
import { getSite } from "@/lib/site";

export const metadata: Metadata = { title: "Registry · Micah & Emily" };

export default function RegistryPage() {
  const { registry } = getSite();

  return (
    <>
      <WfPageHero title="Registry" lead={registry.lead} />

      <section className="wf-section wf-registry">
        <div className="wf-card wf-card-center wf-card-roomy">
          <p className="wf-eyebrow">Registry</p>
          <h2 className="wf-card-h">Amazon</h2>
          <p className="wf-body">{registry.cardBody}</p>
          <a
            href={registry.amazonUrl}
            className="wf-btn wf-btn-solid wf-btn-lg"
            target="_blank"
            rel="noopener noreferrer"
          >
            View our registry
          </a>
        </div>
      </section>

      {registry.note ? (
        <section className="wf-section wf-narrow wf-center wf-section-tail">
          <FloralDivider className="wf-logo wf-logo-sm" variant="black" />
          <p className="wf-body-lg wf-italic">{registry.note}</p>
        </section>
      ) : null}
    </>
  );
}
