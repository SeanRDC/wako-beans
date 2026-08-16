"use client";

import { useEffect, useState } from "react";
import { formatDay, formatLeft, nextRoast } from "@/lib/roast";

/**
 * When the next roast is and how long orders stay open for it, worked out
 * on the visitor's clock. Before the script runs it says only what is always true.
 */
export function RoastClock({ className }: { className?: string }) {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);

  if (!now) return <p className={className}>We roast every Tuesday and ship on Wednesday.</p>;

  const { roast, ships, left } = nextRoast(now);
  return (
    <p className={className}>
      Next roast: <strong>{formatDay(roast)}</strong>. Orders for it close in <strong className="num">{formatLeft(left)}</strong>, and it ships on{" "}
      {formatDay(ships)}.
    </p>
  );
}
