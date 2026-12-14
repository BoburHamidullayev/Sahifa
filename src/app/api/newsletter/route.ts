import { NextResponse } from "next/server";
import { z } from "zod";
import { getPublicSupabase } from "@/lib/supabase/server";

const schema = z.object({ email: z.string().trim().toLowerCase().email().max(200) });

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Toʻgʻri email manzilini kiriting" }, { status: 400 });

  const sb = getPublicSupabase();
  if (sb) {
    const { error } = await sb.from("newsletter_subscribers").insert({ email: parsed.data.email });
    // 23505 = already subscribed → treat as success, don't reveal list membership
    if (error && error.code !== "23505") return NextResponse.json({ error: "Obuna boʻlishda xatolik. Keyinroq urinib koʻring." }, { status: 500 });
    return NextResponse.json({ ok: true });
  }
  // Demo mode: accepted but not stored anywhere (no email service configured).
  return NextResponse.json({ ok: true, demo: true });
}
