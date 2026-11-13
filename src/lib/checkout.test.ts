import { describe, expect, it } from "vitest";
import { orderId, validate } from "./checkout";

const good = {
  name: "Maria Santos",
  email: "maria@example.com",
  phone: "0917 123 4567",
  address: "12 Mabini Street",
  city: "Lipa",
  province: "Batangas",
  postal: "4217",
  payment: "cod",
};

describe("validate", () => {
  it("accepts a complete order", () => {
    const result = validate(good);
    expect(result.ok).toBe(true);
  });

  it("accepts the common ways of writing a mobile number", () => {
    for (const phone of ["09171234567", "0917-123-4567", "+639171234567", " 0917 123 4567 "]) {
      expect(validate({ ...good, phone }).ok, phone).toBe(true);
    }
  });

  it("gives one plain message for each field that is wrong", () => {
    const result = validate({ ...good, email: "maria@", phone: "12345", postal: "42" });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(Object.keys(result.errors).sort()).toEqual(["email", "phone", "postal"]);
    expect(result.errors.phone).toMatch(/mobile number/);
    expect(result.errors.postal).toMatch(/four digits/);
  });

  it("asks for a province and a payment when none is chosen", () => {
    const result = validate({ ...good, province: "", payment: undefined });
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(result.errors.province).toBeTruthy();
    expect(result.errors.payment).toBeTruthy();
  });

  it("flags every empty field", () => {
    const result = validate({});
    expect(result.ok).toBe(false);
    if (result.ok) return;
    expect(Object.keys(result.errors)).toHaveLength(8);
  });
});

describe("orderId", () => {
  it("reads WB, the date, and four characters", () => {
    expect(orderId(new Date("2026-11-17T03:00:00Z"))).toMatch(/^WB-261117-[A-Z0-9]{4}$/);
  });
});
