import { describe, expect, it } from "vitest";
import { brews } from "./brew";
import { coffeeBySlug, coffees, priceOf } from "./coffees";

describe("the shelf", () => {
  it("has five coffees, highest farm first", () => {
    expect(coffees).toHaveLength(5);
    const heights = coffees.map((c) => c.altitude);
    expect(heights).toEqual([...heights].sort((a, b) => b - a));
  });

  it("covers all four species", () => {
    expect(new Set(coffees.map((c) => c.species))).toEqual(new Set(["Arabica", "Robusta", "Excelsa", "Liberica"]));
  });

  it("gives every coffee a unique slug, three notes and its colours", () => {
    expect(new Set(coffees.map((c) => c.slug)).size).toBe(coffees.length);
    for (const coffee of coffees) {
      expect(coffee.notes, coffee.slug).toHaveLength(3);
      for (const value of Object.values(coffee.colors)) expect(value, coffee.slug).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it("points each coffee at a brew method that exists", () => {
    for (const coffee of coffees) expect(brews.some((b) => b.id === coffee.best), coffee.slug).toBe(true);
  });

  it("points each brew method at a coffee that exists", () => {
    for (const brew of brews) expect(coffeeBySlug(brew.coffee), brew.id).toBeDefined();
  });
});

describe("priceOf", () => {
  it("rounds larger bags to the nearest ten pesos", () => {
    const atok = coffeeBySlug("atok")!;
    expect(priceOf(atok, "250")).toBe(520);
    expect(priceOf(atok, "500")).toBe(990);
    expect(priceOf(atok, "1000")).toBe(1870);
  });

  it("makes the bigger bag cheaper per gram", () => {
    for (const coffee of coffees) {
      expect(priceOf(coffee, "500") / 500).toBeLessThan(priceOf(coffee, "250") / 250);
      expect(priceOf(coffee, "1000") / 1000).toBeLessThan(priceOf(coffee, "500") / 500);
    }
  });
});
