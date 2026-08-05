import type { Metadata } from "next";
import credits from "@/content/credits.json";

export const metadata: Metadata = { title: "Credits" };

const where: Record<string, string> = { "farm-film": "Grow, Pick and Dry", "roast-film": "Roast" };

export default function Credits() {
  return (
    <section className="plain field" data-field>
      <h1 className="display">Credits</h1>
      <div className="credit-list">
        <p className="lead">
          The bags and the beans are 3D models made for this site in Blender. The film that plays behind Grow, Pick, Dry and Roast is cut from two films by other people,
          shared under open licences.
        </p>
        {credits.map((c) => (
          <p key={c.image}>
            <strong>{where[c.image]}.</strong>{" "}
            <a href={c.page} target="_blank" rel="noreferrer">
              {c.title}
            </a>{" "}
            by {c.creator}
            {c.via ? `, via ${c.via}` : ""}.{" "}
            <a href={c.licenseUrl} target="_blank" rel="noreferrer">
              {c.license}
            </a>
            . {c.note}
          </p>
        ))}
        <p>None of them shows a Wako Beans farm or roastery: Wako Beans is a portfolio concept.</p>
      </div>
    </section>
  );
}
