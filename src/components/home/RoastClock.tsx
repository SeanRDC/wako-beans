"use client";

import { formatDay, formatLeft, nextRoast } from "@/lib/roast";
import { useNow } from "@/lib/useNow";

/**
 * When the next roast is and how long orders stay open for it, worked out
 * on the visitor's clock. Before the script runs it says only what is always true.
 */
export function RoastClock({ className }: { className?: string }) {
  const now = useNow();

  if (!now) return <p className={className}>We roast every Tuesday and ship on Wednesday.</p>;

  const { roast, ships, left } = nextRoast(now);
  return (
    <p className={className}>
      Next roast: <strong>{formatDay(roast)}</strong>. Orders for it close in <strong className="num">{formatLeft(left)}</strong>, and it ships on{" "}
      {formatDay(ships)}.
    </p>
  );
}
