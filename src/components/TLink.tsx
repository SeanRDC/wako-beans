"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { ComponentProps, MouseEvent } from "react";
import { leave } from "@/lib/transition";

type Props = ComponentProps<typeof Link> & {
  /** colour of the sheet that crosses the screen; defaults to charcoal */
  sheet?: string;
};

/** A link between pages that plays the colour-sheet transition. */
export function TLink({ sheet, onClick, href, ...rest }: Props) {
  const router = useRouter();
  const pathname = usePathname();

  function click(event: MouseEvent<HTMLAnchorElement>) {
    onClick?.(event);
    if (event.defaultPrevented) return;
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    const target = typeof href === "string" ? href : (href.pathname ?? "");
    const [path] = target.split("#");
    if (!target.startsWith("/") || path === pathname || path === "") return; // same page: let the browser do it
    event.preventDefault();
    leave(() => router.push(target), sheet);
  }

  return <Link href={href} onClick={click} {...rest} />;
}
