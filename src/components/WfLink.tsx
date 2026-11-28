import Link from "next/link";
import { isExternalUrl } from "@/lib/links";

/** A link that opens external URLs in a new tab and uses Next's Link for site pages. */
export function WfLink({
  href,
  className,
  children,
}: {
  href: string;
  className?: string;
  children: React.ReactNode;
}) {
  if (isExternalUrl(href)) {
    return (
      <a href={href} className={className} target="_blank" rel="noopener noreferrer">
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}
