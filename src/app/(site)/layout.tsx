import Link from "next/link";
import { scriptFont } from "@/lib/fonts";
import { getSite } from "@/lib/site";

/** Layout for the admin pages: the wine theme with a slim admin header. */
export default function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const site = getSite();

  return (
    <div className="wf-site wf-admin">
      <header className="wf-header">
        <Link href="/admin" className="wf-admin-brand">
          <span className={`wf-header-brand ${scriptFont.className}`}>{site.coupleNames}</span>
          <span className="wf-eyebrow wf-admin-badge">Admin</span>
        </Link>
        <nav className="wf-nav" aria-label="Site">
          <Link href="/" className="wf-nav-link">
            View the website →
          </Link>
        </nav>
      </header>
      <main className="wf-main">{children}</main>
    </div>
  );
}
