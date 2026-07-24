import { describe, expect, it } from "vitest";
import { formatLeft, nextRoast, weekIndex } from "./roast";

// Manila is UTC+8 all year. 17 November 2026 is a Tuesday.
const manila = (iso: string) => new Date(`${iso}+08:00`);

describe("nextRoast", () => {
  it("picks the coming Tuesday on a Monday", () => {
    const { roast, ships } = nextRoast(manila("2026-11-16T10:00:00"));
    expect(roast.toISOString()).toBe(manila("2026-11-17T00:00:00").toISOString());
    expect(ships.toISOString()).toBe(manila("2026-11-18T00:00:00").toISOString());
  });

  it("is a week away on a roast day, because that batch is closed", () => {
    const { roast } = nextRoast(manila("2026-11-17T09:00:00"));
    expect(roast.toISOString()).toBe(manila("2026-11-24T00:00:00").toISOString());
  });

  it("counts the time left until orders close", () => {
    const { left } = nextRoast(manila("2026-11-23T22:30:00"));
    expect(left).toBe(90 * 60 * 1000);
  });

  it("uses Manila's day, not the visitor's", () => {
    // Monday 20:00 UTC is already Tuesday 04:00 in Manila
    const { roast } = nextRoast(new Date("2026-11-16T20:00:00Z"));
    expect(roast.toISOString()).toBe(manila("2026-11-24T00:00:00").toISOString());
  });
});

describe("formatLeft", () => {
  it("drops the units it does not need", () => {
    expect(formatLeft(2 * 86_400_000 + 3 * 3_600_000)).toBe("2 days 3 h");
    expect(formatLeft(86_400_000)).toBe("1 day 0 h");
    expect(formatLeft(5 * 3_600_000 + 7 * 60_000)).toBe("5 h 7 min");
    expect(formatLeft(42 * 60_000)).toBe("42 min");
    expect(formatLeft(-5)).toBe("0 min");
  });
});

describe("weekIndex", () => {
  it("moves to the next coffee each week and wraps", () => {
    const first = weekIndex(manila("2026-11-18T12:00:00"), 5);
    const second = weekIndex(manila("2026-11-25T12:00:00"), 5);
    expect(second).toBe((first + 1) % 5);
    expect(weekIndex(manila("2026-12-23T12:00:00"), 5)).toBe(first);
  });

  it("stays the same within one roast week", () => {
    expect(weekIndex(manila("2026-11-18T00:30:00"), 5)).toBe(weekIndex(manila("2026-11-23T23:30:00"), 5));
  });
});
