import { NextResponse } from "next/server";
import { getServerSupabase, getServiceSupabase } from "@/lib/supabase/server";

/**
 * Secure digital download.
 * 1. Identify the user from the Supabase session cookie.
 * 2. Verify ownership with `owns_digital_variant` (PAID order, not cancelled).
 * 3. Return a 60-second signed URL to the PRIVATE `book-files` bucket.
 * Files are never publicly reachable; the URL expires quickly and is per-request.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ variantId: string }> }) {
  const { variantId } = await params;
  const sb = await getServerSupabase();
  const admin = getServiceSupabase();
  if (!sb || !admin) {
    return NextResponse.json({ error: "Yuklab olish xizmati sozlanmagan (Supabase kerak)" }, { status: 501 });
  }

  const { data: auth } = await sb.auth.getUser();
  if (!auth.user) return NextResponse.json({ error: "Avval tizimga kiring" }, { status: 401 });

  const { data: owns, error: ownErr } = await admin.rpc("owns_digital_variant", { p_user: auth.user.id, p_variant: variantId });
  if (ownErr || !owns) return NextResponse.json({ error: "Bu faylga kirish huquqingiz yoʻq" }, { status: 403 });

  const { data: file } = await admin.from("digital_files").select("storage_path").eq("variant_id", variantId).maybeSingle();
  if (!file) return NextResponse.json({ error: "Fayl hali yuklanmagan. Qoʻllab-quvvatlash bilan bogʻlaning." }, { status: 404 });

  const { data: signed, error } = await admin.storage.from("book-files").createSignedUrl(file.storage_path, 60, { download: true });
  if (error || !signed) return NextResponse.json({ error: "Havola yaratib boʻlmadi" }, { status: 500 });

  return NextResponse.json({ url: signed.signedUrl }, { headers: { "Cache-Control": "no-store" } });
}
