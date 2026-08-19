"use client";

import { usePathname } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { ScrollTrigger, scrollToTop, startScroll } from "@/lib/scroll";
import { arrive } from "@/lib/transition";
import { useCart } from "@/store/cart";
import "@/styles/reveal.css";

/** Everything that has to start once in the browser: smooth scroll, the saved bag, reveals. */
export function Providers({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    void useCart.persist.rehydrate();
    return startScroll();
  }, []);

  // each page: start at the top, let the sheet leave, and watch its parts come into view
  useEffect(() => {
    if (!window.location.hash) scrollToTop();
    arrive();

    const seen = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-in");
          seen.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.08 },
    );
    const watch = () => document.querySelectorAll("[data-reveal]:not(.is-in), [data-lines]:not(.is-in)").forEach((el) => seen.observe(el));
    watch();
    const later = setTimeout(() => {
      watch();
      ScrollTrigger.refresh();
    }, 300);

    return () => {
      clearTimeout(later);
      seen.disconnect();
    };
  }, [pathname]);

  return children;
}
