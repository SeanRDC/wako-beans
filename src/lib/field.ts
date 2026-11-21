/**
 * The colours of whatever lies at a point on the screen: the nearest colour field's ground and ink.
 * Layers that are not fields but sit over them (the bag drawer, the portfolio note) say their own
 * ink with `data-ink` and ground with `data-ground`. Elements that let the pointer through
 * (the cursor itself) are never hit, so they never answer for what is under them.
 */
export type Colours = { ground: string; ink: string };

export function fieldAt(x: number, y: number): Colours | null {
  for (const el of document.elementsFromPoint(x, y)) {
    const layer = el.closest<HTMLElement>("[data-ink]");
    if (layer) return { ground: layer.dataset.ground ?? "#ffffff", ink: layer.dataset.ink ?? "#1e1c1b" };
    const field = el.closest<HTMLElement>("[data-field]");
    if (field) {
      const style = getComputedStyle(field);
      return { ground: style.getPropertyValue("--ground").trim(), ink: field.dataset.barInk ?? style.getPropertyValue("--ink").trim() };
    }
  }
  return null;
}
