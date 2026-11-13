import { z } from "zod";
import type { Line } from "@/store/cart";

export const provinces = [
  "Metro Manila",
  "Batangas",
  "Benguet",
  "Bulacan",
  "Cavite",
  "Cebu",
  "Davao del Sur",
  "Iloilo",
  "Laguna",
  "Pampanga",
  "Rizal",
  "Sultan Kudarat",
  "Another province",
] as const;

export const payments = [
  { id: "cod", label: "Cash on delivery" },
  { id: "gcash", label: "GCash, on delivery" },
] as const;

export const orderSchema = z.object({
  name: z.string().trim().min(2, "Tell us who the bags are for."),
  email: z.email("That email address doesn't look right."),
  phone: z
    .string()
    .trim()
    .min(11)
    .max(16)
    .regex(/^(\+63|0)9\d{2}[ -]?\d{3}[ -]?\d{4}$/, "Use a mobile number such as 0917 123 4567."),
  address: z.string().trim().min(6, "Add the house number and street."),
  city: z.string().trim().min(2, "Add the city or town."),
  province: z.enum(provinces, "Choose a province."),
  postal: z.string().trim().regex(/^\d{4}$/, "A postal code has four digits."),
  payment: z.enum(["cod", "gcash"], "Choose how you would pay."),
});

export type OrderForm = z.infer<typeof orderSchema>;
export type OrderErrors = Partial<Record<keyof OrderForm, string>>;

export type Order = {
  id: string;
  placed: string;
  form: OrderForm;
  lines: Line[];
  subtotal: number;
  /** taken off for complete sets of five; absent on orders placed before sets existed */
  discount?: number;
  shipping: number;
  total: number;
};

export function validate(values: Record<string, unknown>): { ok: true; data: OrderForm } | { ok: false; errors: OrderErrors } {
  const result = orderSchema.safeParse(values);
  if (result.success) return { ok: true, data: result.data };
  const errors: OrderErrors = {};
  for (const issue of result.error.issues) {
    const key = issue.path[0] as keyof OrderForm;
    if (key && !errors[key]) errors[key] = issue.message;
  }
  return { ok: false, errors };
}

/** WB, the date, and four characters: enough to read back over the phone. */
export function orderId(now: Date = new Date()) {
  const date = now.toISOString().slice(2, 10).replaceAll("-", "");
  const tail = Math.random().toString(36).slice(2, 6).toUpperCase().padEnd(4, "X");
  return `WB-${date}-${tail}`;
}
