import { z } from "zod";

export const UZ_REGIONS = [
  "Toshkent shahri",
  "Toshkent viloyati",
  "Andijon viloyati",
  "Buxoro viloyati",
  "Fargʻona viloyati",
  "Jizzax viloyati",
  "Xorazm viloyati",
  "Namangan viloyati",
  "Navoiy viloyati",
  "Qashqadaryo viloyati",
  "Qoraqalpogʻiston Respublikasi",
  "Samarqand viloyati",
  "Sirdaryo viloyati",
  "Surxondaryo viloyati",
] as const;

/** +998 XX XXX XX XX — accepts spaces, dashes, brackets. */
export const uzPhone = z
  .string()
  .trim()
  .transform((v) => v.replace(/[^\d+]/g, ""))
  .refine((v) => /^(\+?998)?\d{9}$/.test(v), "Telefon raqami notoʻgʻri. Masalan: +998 90 123 45 67")
  .transform((v) => {
    const d = v.replace(/\D/g, "").slice(-9);
    return `+998${d}`;
  });

export const addressSchema = z.object({
  region: z.enum(UZ_REGIONS, { message: "Viloyatni tanlang" }),
  city: z.string().trim().min(2, "Shahar yoki tumanni kiriting").max(80),
  street: z.string().trim().min(5, "Koʻcha va uy raqamini kiriting").max(160),
  apartment: z.string().trim().max(40).optional().or(z.literal("")),
  note: z.string().trim().max(300).optional().or(z.literal("")),
});

export const customerSchema = z.object({
  firstName: z.string().trim().min(2, "Ismingizni kiriting").max(60),
  lastName: z.string().trim().min(2, "Familiyangizni kiriting").max(60),
  phone: uzPhone,
  email: z.string().trim().toLowerCase().email("Toʻgʻri email kiriting").max(200),
});

export const orderRequestSchema = z
  .object({
    items: z
      .array(z.object({ variantId: z.string().min(1).max(120), quantity: z.number().int().min(1).max(10) }))
      .min(1, "Savat boʻsh")
      .max(50),
    customer: customerSchema,
    delivery: z.enum(["standard", "express", "pickup", "none"]),
    address: addressSchema.nullable(),
    payment: z.enum(["cash", "click", "payme", "uzcard_humo"]),
    promoCode: z.string().trim().max(40).optional(),
    userId: z.string().max(100).nullable().optional(), // demo mode only; Supabase derives it from the session
    agree: z.literal(true, { message: "Shartlarga rozilik bildiring" }),
  })
  .superRefine((v, ctx) => {
    if ((v.delivery === "standard" || v.delivery === "express") && !v.address)
      ctx.addIssue({ code: "custom", path: ["address"], message: "Yetkazib berish manzilini kiriting" });
    if (v.delivery === "express" && v.address && v.address.region !== "Toshkent shahri")
      ctx.addIssue({ code: "custom", path: ["delivery"], message: "Ekspress yetkazib berish faqat Toshkent shahri uchun" });
  });

export type OrderRequest = z.infer<typeof orderRequestSchema>;
