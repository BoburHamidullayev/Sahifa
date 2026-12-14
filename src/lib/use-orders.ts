"use client";
/* eslint-disable @typescript-eslint/no-explicit-any */
import { useEffect, useMemo, useState } from "react";
import type { Address, Order } from "@/types";
import { useAccount } from "@/lib/store/account";
import { useAuth } from "@/components/auth/auth-provider";
import { getBrowserSupabase } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { uid } from "@/lib/utils";

/** The signed-in customer's orders: Supabase (RLS: own rows only) or the demo store. */
export function useMyOrders() {
  const { user } = useAuth();
  const local = useAccount((s) => s.orders);
  const [remote, setRemote] = useState<Order[] | null>(null);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  useEffect(() => {
    if (!isSupabaseConfigured || !user) return;
    const sb = getBrowserSupabase()!;
    setLoading(true);
    sb.from("orders")
      .select("*, order_items(*), order_events(*)")
      .order("created_at", { ascending: false })
      .then(({ data }: { data: any[] | null }) => {
        setRemote(
          (data ?? []).map((o: any) => ({
            id: o.id,
            number: o.number,
            userId: o.user_id,
            createdAt: o.created_at,
            status: o.status,
            items: (o.order_items ?? []).map((i: Record<string, unknown>) => ({
              bookId: i.book_id as string,
              variantId: i.variant_id as string,
              title: i.title as string,
              authorName: i.author_name as string,
              format: i.format as "physical" | "digital",
              variantLabel: i.variant_label as string,
              unitPrice: i.unit_price as number,
              quantity: i.quantity as number,
            })),
            customer: o.customer,
            address: o.address,
            delivery: o.delivery,
            payment: o.payment_method,
            promoCode: o.promo_code ?? undefined,
            subtotal: o.subtotal,
            discount: o.discount,
            deliveryCost: o.delivery_cost,
            total: o.total,
            tracking: (o.order_events ?? []).map((e: Record<string, string>) => ({ status: e.status, at: e.created_at, note: e.note ?? "" })),
            paymentStatus: o.payment_status,
          })) as Order[],
        );
        setLoading(false);
      });
  }, [user]);

  const orders = useMemo(() => {
    if (!user) return [];
    if (isSupabaseConfigured) return remote ?? [];
    return local.filter((o) => o.userId === user.id);
  }, [user, local, remote]);

  return { orders, loading: isSupabaseConfigured ? loading : false };
}

const NONE: Address[] = [];

/** Saved addresses: Supabase `addresses` table (RLS) or the demo store. */
export function useAddresses() {
  const { user } = useAuth();
  const localList = useAccount((s) => (user ? s.addresses[user.id] : undefined)) ?? NONE;
  const saveLocal = useAccount((s) => s.saveAddress);
  const deleteLocal = useAccount((s) => s.deleteAddress);
  const [remote, setRemote] = useState<Address[]>([]);

  const reload = async () => {
    const sb = getBrowserSupabase();
    if (!sb || !user) return;
    const { data } = await sb.from("addresses").select("*").order("created_at");
    setRemote(
      ((data ?? []) as any[]).map((a: any) => ({ id: a.id, label: a.label, region: a.region, city: a.city, street: a.street, apartment: a.apartment ?? "", note: a.note ?? "", isDefault: a.is_default })),
    );
  };
  useEffect(() => {
    if (isSupabaseConfigured) reload();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const save = async (a: Address) => {
    if (!user) return;
    if (!isSupabaseConfigured) return saveLocal(user.id, a);
    const sb = getBrowserSupabase()!;
    if (a.isDefault) await sb.from("addresses").update({ is_default: false }).eq("user_id", user.id);
    const row = { user_id: user.id, label: a.label, region: a.region, city: a.city, street: a.street, apartment: a.apartment, note: a.note, is_default: !!a.isDefault };
    if (remote.some((r) => r.id === a.id)) await sb.from("addresses").update(row).eq("id", a.id);
    else await sb.from("addresses").insert(row);
    await reload();
  };
  const remove = async (id: string) => {
    if (!user) return;
    if (!isSupabaseConfigured) return deleteLocal(user.id, id);
    await getBrowserSupabase()!.from("addresses").delete().eq("id", id);
    await reload();
  };

  return { addresses: isSupabaseConfigured ? remote : localList, save, remove, newId: () => uid("ad_") };
}
