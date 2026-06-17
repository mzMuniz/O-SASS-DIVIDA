import { NextResponse, type NextRequest } from "next/server";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  if (process.env.NODE_ENV === "production" && process.env.ENABLE_WEBHOOK_TEST !== "true") {
    return NextResponse.json({ error: "Webhook test route is disabled in production." }, { status: 403 });
  }

  const { email, name, orderId, action } = await request.json();
  const secret = process.env.KIWIFY_WEBHOOK_SECRET;
  const productId = process.env.KIWIFY_PRODUCT_ID;

  if (!secret || !productId) {
    return NextResponse.json({ error: "Missing KIWIFY_WEBHOOK_SECRET or KIWIFY_PRODUCT_ID." }, { status: 500 });
  }

  if (!email || !orderId) {
    return NextResponse.json({ error: "Email and Order ID are required." }, { status: 400 });
  }

  const status = action === "refund" ? "refunded" : "approved";
  const event = action === "refund" ? "refund" : "payment_approved";
  const payload = {
    event,
    status,
    order_id: orderId,
    product_id: productId,
    product: {
      id: productId,
      name: "Plano Anti-Divida",
    },
    customer: {
      email,
      name,
    },
    test: true,
    sent_from: "/webhook-test",
  };

  const webhookUrl = new URL("/api/kiwify-webhook", request.url);
  const response = await fetch(webhookUrl, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-kiwify-webhook-secret": secret,
    },
    body: JSON.stringify(payload),
  });

  const result = await response.json().catch(() => null);

  return NextResponse.json({
    ok: response.ok,
    status: response.status,
    sent_payload: payload,
    webhook_response: result,
  }, { status: response.ok ? 200 : response.status });
}
