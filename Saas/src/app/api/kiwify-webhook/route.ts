import { normalizeKiwifyPayload, isAllowedProduct, validateKiwifySecret } from "@/lib/kiwify";
import { sendAccessEmail } from "@/lib/email";
import { createAdminClient } from "@/lib/supabase/admin";
import { NextResponse, type NextRequest } from "next/server";

export const dynamic = "force-dynamic";

async function findUserByEmail(supabase: ReturnType<typeof createAdminClient>, email: string) {
  const { data: users, error } = await supabase.auth.admin.listUsers();
  if (error) throw error;
  return users.users.find((user) => user.email?.toLowerCase() === email.toLowerCase()) ?? null;
}

async function createOrFindUser(supabase: ReturnType<typeof createAdminClient>, email: string, name: string | null) {
  const existing = await findUserByEmail(supabase, email);
  if (existing) return existing;

  const { data, error } = await supabase.auth.admin.createUser({
    email,
    email_confirm: true,
    user_metadata: name ? { full_name: name } : undefined,
  });

  if (error) throw error;
  return data.user;
}

export async function POST(request: NextRequest) {
  if (!validateKiwifySecret(request)) {
    return NextResponse.json({ error: "Invalid webhook secret." }, { status: 401 });
  }

  let payload: Record<string, any>;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const normalized = normalizeKiwifyPayload(payload);

  if (!normalized.buyerEmail) {
    return NextResponse.json({ error: "Buyer email not found in payload.", normalized }, { status: 400 });
  }

  if (!isAllowedProduct(normalized.productId)) {
    return NextResponse.json({ error: "Product is not allowed.", normalized }, { status: 403 });
  }

  if (normalized.status === "ignored") {
    return NextResponse.json({ ok: true, ignored: true, normalized });
  }

  const supabase = createAdminClient();
  const user = await createOrFindUser(supabase, normalized.buyerEmail, normalized.buyerName);
  const accessStatus = normalized.status === "approved" ? "active" : "blocked";

  const { error: profileError } = await supabase
    .from("profiles")
    .upsert(
      {
        user_id: user.id,
        email: normalized.buyerEmail,
        full_name: normalized.buyerName,
        access_status: accessStatus,
      },
      { onConflict: "user_id" },
    );

  if (profileError) {
    return NextResponse.json({ error: profileError.message }, { status: 500 });
  }

  const purchaseStatus = normalized.status;
  const purchasePayload = {
    user_id: user.id,
    kiwify_order_id: normalized.orderId,
    buyer_email: normalized.buyerEmail,
    product_id: normalized.productId,
    status: purchaseStatus,
    approved_at: purchaseStatus === "approved" ? new Date().toISOString() : null,
    refunded_at: purchaseStatus === "refunded" || purchaseStatus === "chargeback" ? new Date().toISOString() : null,
    canceled_at: purchaseStatus === "canceled" ? new Date().toISOString() : null,
    raw_payload: payload,
  };

  const query = normalized.orderId
    ? supabase.from("purchases").upsert(purchasePayload, { onConflict: "kiwify_order_id" })
    : supabase.from("purchases").insert(purchasePayload);

  const { error: purchaseError } = await query;

  if (purchaseError) {
    return NextResponse.json({ error: purchaseError.message }, { status: 500 });
  }

  let emailSent = false;
  let emailError: string | null = null;

  if (purchaseStatus === "approved") {
    try {
      await sendAccessEmail({
        to: normalized.buyerEmail,
        name: normalized.buyerName,
      });
      emailSent = true;
    } catch (error) {
      emailError = error instanceof Error ? error.message : "Unknown email error.";
      console.error("[Kiwify webhook] Failed to send access email", error);
    }
  }

  return NextResponse.json({ ok: true, normalized, user_id: user.id, access_status: accessStatus, email_sent: emailSent, email_error: emailError });
}
