import { steps } from "@/content/home";
import "@/styles/home/process.css";

/** Grow, pick, dry, roast: each verb has a screen of its own and holds the centre while it passes. */
export function Process() {
  return (
    <section id="process" className="process" aria-label="From the tree to the bag: grow, pick, dry, roast">
      {steps.map((step) => (
        <article className="step" key={step.verb} data-field data-bar="clear" data-bar-ink="#ffffff">
          <div className="step-track">
            <h2 className="step-verb display">{step.verb}</h2>
          </div>
          <p className="step-text">{step.text}</p>
        </article>
      ))}
    </section>
  );
}
