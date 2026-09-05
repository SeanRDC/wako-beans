import { beforeEach, describe, expect, it } from "vitest";
import { coffees } from "@/content/coffees";
import { FREE_SHIPPING_FROM, lineKey, MAX_QTY, SET_OFF, SHIPPING, setsIn, totals, unitPrice, useCart, type Line } from "./cart";

const atok: Line = { slug: "atok", size: "250", grind: "whole", qty: 1 };

beforeEach(() => useCart.setState({ lines: [], open: false }));

describe("the bag", () => {
  it("adds a new line", () => {
    useCart.getState().add(atok);
    expect(useCart.getState().lines).toEqual([atok]);
  });

  it("stacks the same coffee, size and grind into one line", () => {
    useCart.getState().add(atok);
    useCart.getState().add({ ...atok, qty: 2 });
    expect(useCart.getState().lines).toEqual([{ ...atok, qty: 3 }]);
  });

  it("keeps a different grind as its own line", () => {
    useCart.getState().add(atok);
    useCart.getState().add({ ...atok, grind: "filter" });
    expect(useCart.getState().lines).toHaveLength(2);
  });

  it("never holds more than the limit of one line", () => {
    useCart.getState().add({ ...atok, qty: MAX_QTY });
    useCart.getState().add({ ...atok, qty: 5 });
    expect(useCart.getState().lines[0].qty).toBe(MAX_QTY);
  });

  it("removes a line when its quantity reaches zero", () => {
    useCart.getState().add(atok);
    useCart.getState().setQty(lineKey(atok), 0);
    expect(useCart.getState().lines).toEqual([]);
  });

  it("removes and clears", () => {
    useCart.getState().add(atok);
    useCart.getState().add({ ...atok, slug: "lipa" });
    useCart.getState().remove(lineKey(atok));
    expect(useCart.getState().lines.map((l) => l.slug)).toEqual(["lipa"]);
    useCart.getState().clear();
    expect(useCart.getState().lines).toEqual([]);
  });
});

describe("totals", () => {
  it("is all zeros for an empty bag, with no shipping", () => {
    expect(totals([])).toEqual({ subtotal: 0, count: 0, discount: 0, shipping: 0, total: 0 });
  });

  it("charges shipping under the free-shipping line", () => {
    const t = totals([atok]);
    expect(t.subtotal).toBe(520);
    expect(t.shipping).toBe(SHIPPING);
    expect(t.total).toBe(520 + SHIPPING);
  });

  it("ships free from the line upward", () => {
    const t = totals([{ ...atok, qty: 3 }]);
    expect(t.subtotal).toBeGreaterThanOrEqual(FREE_SHIPPING_FROM);
    expect(t.shipping).toBe(0);
  });

  it("prices larger bags by their own size", () => {
    expect(totals([{ ...atok, size: "500" }]).subtotal).toBe(990);
    expect(totals([{ ...atok, size: "1000" }]).subtotal).toBe(1870);
  });

  it("ignores a coffee that no longer exists", () => {
    expect(totals([{ ...atok, slug: "gone" }]).count).toBe(0);
  });
});

describe("standing orders", () => {
  it("are a tenth cheaper, to the nearest ten pesos", () => {
    expect(unitPrice({ slug: "atok", size: "250", plan: "once" })).toBe(520);
    expect(unitPrice({ slug: "atok", size: "250", plan: "2w" })).toBe(470);
    expect(unitPrice({ slug: "atok", size: "1000", plan: "4w" })).toBe(1680);
  });

  it("stay on their own line, apart from a one-time bag of the same coffee", () => {
    useCart.getState().add(atok);
    useCart.getState().add({ ...atok, plan: "2w" });
    expect(useCart.getState().lines).toHaveLength(2);
  });

  it("treat a line saved before plans existed as one time", () => {
    expect(lineKey(atok)).toBe(lineKey({ ...atok, plan: "once" }));
  });
});

describe("the whole hill", () => {
  const set: Line[] = coffees.map((c) => ({ slug: c.slug, size: "250", grind: "whole", qty: 1 }));

  it("takes the set price off when all five are in the bag", () => {
    const t = totals(set);
    expect(setsIn(set)).toBe(1);
    expect(t.discount).toBe(SET_OFF);
    expect(t.total).toBe(t.subtotal - SET_OFF);
  });

  it("counts two sets only when there are two of every coffee", () => {
    const most = set.map((l, i) => ({ ...l, qty: i === 0 ? 1 : 2 }));
    expect(setsIn(most)).toBe(1);
    expect(setsIn(set.map((l) => ({ ...l, qty: 2 })))).toBe(2);
  });

  it("gives nothing for four of the five, or for larger bags", () => {
    expect(totals(set.slice(1)).discount).toBe(0);
    expect(totals(set.map((l) => ({ ...l, size: "500" as const }))).discount).toBe(0);
  });

  it("works out free shipping after the set price is taken off", () => {
    const t = totals(set);
    expect(t.subtotal - t.discount).toBeGreaterThanOrEqual(FREE_SHIPPING_FROM);
    expect(t.shipping).toBe(0);
  });
});
