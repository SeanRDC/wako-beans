import Link from "next/link";
import "@/styles/bar.css";

/** The bar: wordmark, a few links, the bag. */
export function Bar() {
  return (
    <header className="bar">
      <Link href="/" className="bar-mark" aria-label="Wako Beans, home">
        Wako Beans
      </Link>
      <nav className="bar-links" aria-label="Main">
        <Link href="/shop">Shop</Link>
        <Link href="/#species" className="bar-hide">
          Species
        </Link>
        <Link href="/#brew" className="bar-hide">
          Brew
        </Link>
        <button type="button" className="bar-bag">
          Bag
          <span className="bar-count">0</span>
        </button>
      </nav>
    </header>
  );
}
