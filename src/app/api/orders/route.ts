import { NextResponse } from "next/server";
import { orderRequestSchema } from "@/lib/validation/checkout";
import { getAllBooks, getAuthorsMap } from "@/lib/data/repository";
import { computeTotals } from "@/lib/pricing";
import { providers } from "@/lib/payments";
import { getServerSupabase, getServiceSupabase } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { Order, OrderItem } from "@/types";
import { SITE } from "@/lib/utils";

function orderNumber() {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const rnd = Array.from(crypto.getRandomValues(new Uint8Array(5)), (b) => alphabet[b % alphabet.length]).join("");
  return `SH-${ymd}-${rnd}`;
}

/**
 * Creates an order. All prices, discounts, delivery and stock are recomputed
 * here from the catalog — the client's numbers are never trusted.
 */
export async function POST(req: Request) {
  const body = await req.json().catch(() => null);
  const parsed = orderRequestSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0]?.message ?? "Maʼlumotlar notoʻgʻri", issues: parsed.error.issues }, { status: 400 });
  }
  const input = parsed.data;

  // Resolve user: Supabase session (trusted) or demo user id (demo only).
  let userId: string | null = null;
  if (isSupabaseConfigured) {
    const sb = await getServerSupabase();
    const { data } = (await sb?.auth.getUser()) ?? { data: { user: null } };
    userId = data.user?.id ?? null;
  } else {
    userId = input.userId ?? null;
  }

  const [books, authors] = await Promise.all([getAllBooks(), getAuthorsMap()]);
  const items: OrderItem[] = [];
  for (const line of input.items) {
    const book = books.find((b) => b.variants.some((v) => v.id === line.variantId));
    const v = book?.variants.find((x) => x.id === line.variantId);
    if (!book || !v) return NextResponse.json({ error: "Savatdagi kitoblardan biri endi mavjud emas" }, { status: 409 });
    const quantity = v.format === "digital" ? 1 : line.quantity;
    if (v.format === "physical" && v.stock < quantity) {
      return NextResponse.json({ error: `“${book.title}” omborda yetarli emas (qoldiq: ${v.stock})` }, { status: 409 });
    }
    items.push({
      bookId: book.id,
      variantId: v.id,
      title: book.title,
      authorName: authors[book.authorId]?.name ?? "",
      format: v.format,
      variantLabel: v.label,
      unitPrice: v.price,
      quantity,
    });
  }

  const hasPhysical = items.some((i) => i.format === "physical");
  const hasDigital = items.some((i) => i.format === "digital");
  if (hasDigital && !userId) return NextResponse.json({ error: "Elektron kitoblarni xarid qilish uchun hisobingizga kiring" }, { status: 401 });
  if (hasDigital && input.payment === "cash") return NextResponse.json({ error: "Elektron kitoblar uchun onlayn toʻlov usulini tanlang" }, { status: 400 });
  const delivery = hasPhysical ? input.delivery : "none";
  if (hasPhysical && delivery === "none") return NextResponse.json({ error: "Yetkazib berish usulini tanlang" }, { status: 400 });

  const subtotal = items.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
  const totals = computeTotals({ subtotal, promoCode: input.promoCode, delivery });
  if (input.promoCode && totals.promo && !totals.promo.ok) {
    return NextResponse.json({ error: totals.promo.error }, { status: 400 });
  }

  const online = input.payment !== "cash";
  const provider = online ? providers[input.payment as Exclude<typeof input.payment, "cash">] : null;
  const configured = provider ? provider.isConfigured() : true;
  const now = new Date().toISOString();
  const number = orderNumber();

  const order: Order = {
    id: crypto.randomUUID(),
    number,
    userId,
    createdAt: now,
    status: online ? "pending_payment" : "processing",
    items,
    customer: input.customer,
    address: delivery === "standard" || delivery === "express" ? input.address : null,
    delivery,
    payment: input.payment,
    promoCode: totals.promo?.ok ? totals.promo.promo.code : undefined,
    subtotal: totals.subtotal,
    discount: totals.discount,
    deliveryCost: totals.deliveryCost,
    total: totals.total,
    paymentNotice:
      online && !configured
        ? `${provider?.label} integratsiyasi hali sozlanmagan. Buyurtma “toʻlov kutilmoqda” holatida saqlandi — operator siz bilan bogʻlanadi.`
        : undefined,
    tracking: [{ status: online ? "pending_payment" : "processing", at: now, note: online ? "Buyurtma yaratildi, toʻlov kutilmoqda" : "Buyurtma qabul qilindi" }],
  };

  // ---------- persist (Supabase) ----------
  const admin = getServiceSupabase();
  if (admin) {
    for (const i of items.filter((x) => x.format === "physical")) {
      const { data: ok } = await admin.rpc("reserve_inventory", { p_variant: i.variantId, p_qty: i.quantity });
      if (!ok) return NextResponse.json({ error: `“${i.title}” omborda yetarli emas` }, { status: 409 });
    }
    const { error } = await admin.from("orders").insert({
      id: order.id,
      number,
      user_id: userId,
      status: order.status,
      payment_method: order.payment,
      payment_status: online ? "pending" : "pending",
      delivery,
      customer: order.customer,
      address: order.address,
      promo_code: order.promoCode ?? null,
      subtotal: order.subtotal,
      discount: order.discount,
      delivery_cost: order.deliveryCost,
      total: order.total,
    });
    if (error) {
      console.error("[orders] insert failed", error);
      return NextResponse.json({ error: "Buyurtmani saqlab boʻlmadi. Keyinroq urinib koʻring." }, { status: 500 });
    }
    await admin.from("order_items").insert(
      items.map((i) => ({
        order_id: order.id,
        book_id: i.bookId,
        variant_id: i.variantId,
        title: i.title,
        author_name: i.authorName,
        format: i.format,
        variant_label: i.variantLabel,
        unit_price: i.unitPrice,
        quantity: i.quantity,
      })),
    );
    await admin.from("order_events").insert({ order_id: order.id, status: order.status, note: order.tracking[0].note });
  }

  // ---------- payment redirect (only when a provider is really configured) ----------
  let redirectUrl: string | undefined;
  if (provider && configured) {
    const session = await provider.createCheckout({ id: order.id, number, total: order.total, returnUrl: `${SITE.url}/checkout/success/${number}` });
    redirectUrl = session.redirectUrl;
  }

  return NextResponse.json({ order, redirectUrl, persisted: Boolean(admin) }, { status: 201 });
}
