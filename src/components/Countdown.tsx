"use client";

import { useEffect, useState } from "react";

/** "123 days to go", worked out in the visitor's browser so it never goes stale. */
export function Countdown({ isoDate, className }: { isoDate: string; className?: string }) {
  const [label, setLabel] = useState<string | null>(null);

  useEffect(() => {
    const [y, m, d] = isoDate.split("-").map(Number);
    const wedding = Date.UTC(y, m - 1, d);
    const now = new Date();
    const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    const days = Math.round((wedding - today) / 86_400_000);
    if (days > 1) setLabel(`${days} days to go`);
    else if (days === 1) setLabel("Tomorrow!");
    else if (days === 0) setLabel("Today is the day!");
    else setLabel("Happily married");
  }, [isoDate]);

  // Keep the line's height before it loads so the page doesn't jump.
  return <p className={className}>{label ?? " "}</p>;
}
