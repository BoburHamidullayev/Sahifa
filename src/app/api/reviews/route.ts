import { NextResponse } from "next/server";
import { z } from "zod";
import { getServerSupabase } from "@/lib/supabase/server";

/**
 * Reviews (Supabase mode). Runs as the signed-in user, so RLS guarantees users
 * can only write their own review. `verified_purchase` is set by a DB trigger.
 * In demo mode reviews are stored client-side and this route returns 501.
 */
const schema = z.object({
  bookId: z.string().min(1).max(100),
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().min(2).max(120),
  body: z.string().trim().min(10).max(4000),
});

async function authed() {
  const sb = await getServerSupabase();
  if (!sb) return { error: NextResponse.json({ error: "Supabase sozlanmagan" }, { status: 501 }) } as const;
  const { data } = await sb.auth.getUser();
  if (!data.user) return { error: NextResponse.json({ error: "Avval tizimga kiring" }, { status: 401 }) } as const;
  return { sb, user: data.user } as const;
}

export async function POST(req: Request) {
  const a = await authed();
  if ("error" in a) return a.error;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Maʼlumotlar notoʻgʻri" }, { status: 400 });
  const { bookId, ...rest } = parsed.data;
  const { error } = await a.sb.from("reviews").insert({ book_id: bookId, user_id: a.user.id, ...rest });
  if (error) return NextResponse.json({ error: error.code === "23505" ? "Siz bu kitobga allaqachon sharh yozgansiz" : "Saqlab boʻlmadi" }, { status: 400 });
  return NextResponse.json({ ok: true });
}

export async function PUT(req: Request) {
  const a = await authed();
  if ("error" in a) return a.error;
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Maʼlumotlar notoʻgʻri" }, { status: 400 });
  const { bookId, ...rest } = parsed.data;
  const { error } = await a.sb.from("reviews").update(rest).eq("book_id", bookId).eq("user_id", a.user.id);
  if (error) return NextResponse.json({ error: "Saqlab boʻlmadi" }, { status: 400 });
  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const a = await authed();
  if ("error" in a) return a.error;
  const bookId = new URL(req.url).searchParams.get("bookId");
  if (!bookId) return NextResponse.json({ error: "bookId kerak" }, { status: 400 });
  await a.sb.from("reviews").delete().eq("book_id", bookId).eq("user_id", a.user.id);
  return NextResponse.json({ ok: true });
}
