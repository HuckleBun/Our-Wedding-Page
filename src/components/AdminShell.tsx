import { AdminNav } from "@/components/AdminNav";
import { isAdminSession } from "@/lib/auth";
import { scriptFont } from "@/lib/fonts";

type AdminShellProps = {
  title: string;
  lead?: string;
  children: React.ReactNode;
};

export async function AdminShell({ title, lead, children }: AdminShellProps) {
  const authed = await isAdminSession();

  return (
    <>
      <section className="wf-floral wf-admin-hero">
        <div className="wf-admin-hero-inner">
          <h1 className={`wf-script wf-admin-title ${scriptFont.className}`}>{title}</h1>
          {lead ? <p className="wf-admin-lead">{lead}</p> : null}
        </div>
      </section>
      <div className="container wf-admin-body">
        {authed ? <AdminNav /> : null}
        {children}
      </div>
    </>
  );
}
