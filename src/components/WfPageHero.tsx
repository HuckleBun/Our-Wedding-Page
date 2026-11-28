import { FloralDivider } from "@/components/FloralDivider";
import { scriptFont } from "@/lib/fonts";

/** Floral title band at the top of Details, Travel and Registry. */
export function WfPageHero({ title, lead }: { title: string; lead: string }) {
  return (
    <section className="wf-floral wf-page-hero">
      <div className="wf-page-hero-inner">
        <FloralDivider className="wf-logo wf-logo-md" variant="black" />
        <h1 className={`wf-script wf-page-title ${scriptFont.className}`}>{title}</h1>
        <p className="wf-body-lg wf-italic">{lead}</p>
      </div>
    </section>
  );
}
