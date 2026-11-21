import { TLink } from "./TLink";
import "@/styles/foot.css";

/** The close of every page: one quiet line. */
export function Foot() {
  return (
    <footer className="foot">
      <p>Wako Beans, a portfolio concept</p>
      <nav aria-label="Footer">
        <TLink href="/shop">Shop</TLink>
        <TLink href="/orders">Your orders</TLink>
        <TLink href="/credits">Credits</TLink>
        <a href="https://github.com/SeanRDC" target="_blank" rel="noreferrer">
          GitHub
        </a>
        <a href="https://www.linkedin.com/in/sean-rhani-dela-cruz-834573334" target="_blank" rel="noreferrer">
          LinkedIn
        </a>
        <a href="https://wako-matcha.vercel.app/" target="_blank" rel="noreferrer">
          Wako Matcha
        </a>
      </nav>
      <p className="foot-end">Designed and built by Sean Rhani Dela Cruz, 2026</p>
    </footer>
  );
}
