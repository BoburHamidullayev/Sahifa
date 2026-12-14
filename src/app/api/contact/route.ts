import { NextResponse } from "next/server";
import { z } from "zod";
import { getPublicSupabase } from "@/lib/supabase/server";

const schema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  topic: z.string().trim().max(60),
  message: z.string().trim().min(10).max(4000),
  website: z.string().max(0).optional(), // honeypot
});

export async function POST(req: Request) {
  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Maydonlarni toʻgʻri toʻldiring" }, { status: 400 });
  const { website: _hp, ...data } = parsed.data;
  const sb = getPublicSupabase();
  if (!sb) return NextResponse.json({ ok: true, demo: true });
  const { error } = await sb.from("contact_messages").insert(data);
  if (error) return NextResponse.json({ error: "Xabarni yuborib boʻlmadi" }, { status: 500 });
  return NextResponse.json({ ok: true });
}
