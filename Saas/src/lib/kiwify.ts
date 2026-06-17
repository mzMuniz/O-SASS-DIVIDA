export type KiwifyAccessStatus = "approved" | "refunded" | "canceled" | "chargeback" | "ignored";

export type NormalizedKiwifyPayload = {
  buyerEmail: string | null;
  buyerName: string | null;
  orderId: string | null;
  productId: string | null;
  productName: string | null;
  status: KiwifyAccessStatus;
  event: string | null;
};

type AnyRecord = Record<string, any>;

function readPath(payload: AnyRecord, paths: string[]) {
  for (const path of paths) {
    const value = path.split(".").reduce<any>((current, key) => current?.[key], payload);
    if (value !== undefined && value !== null && String(value).trim() !== "") {
      return String(value).trim();
    }
  }

  return null;
}

function normalizeStatus(value: string | null): KiwifyAccessStatus {
  const status = (value ?? "").toLowerCase();

  if (["approved", "paid", "payment_approved", "compra_aprovada", "order_approved", "purchase_approved"].some((item) => status.includes(item))) {
    return "approved";
  }

  if (["refunded", "refund", "reembolso", "reembolsada"].some((item) => status.includes(item))) {
    return "refunded";
  }

  if (["chargeback", "dispute", "contestacao", "contestação"].some((item) => status.includes(item))) {
    return "chargeback";
  }

  if (["canceled", "cancelled", "cancelado", "cancelada", "subscription_canceled"].some((item) => status.includes(item))) {
    return "canceled";
  }

  return "ignored";
}

export function normalizeKiwifyPayload(payload: AnyRecord): NormalizedKiwifyPayload {
  const event = readPath(payload, ["event", "event_type", "type", "webhook_event", "status"]);
  const rawStatus = readPath(payload, ["status", "order_status", "payment_status", "transaction.status", "sale.status", "order.status"]) ?? event;

  return {
    buyerEmail: readPath(payload, ["customer.email", "buyer.email", "client.email", "user.email", "email", "Customer.email", "Buyer.email"]),
    buyerName: readPath(payload, ["customer.name", "buyer.name", "client.name", "user.name", "name", "Customer.name", "Buyer.name"]),
    orderId: readPath(payload, ["order_id", "order.id", "transaction_id", "transaction.id", "sale_id", "sale.id", "id", "checkout_id"]),
    productId: readPath(payload, ["product_id", "product.id", "Product.id", "product.code", "product.uuid", "offer.product_id"]),
    productName: readPath(payload, ["product_name", "product.name", "Product.name", "offer.name"]),
    status: normalizeStatus(rawStatus),
    event,
  };
}

export function isAllowedProduct(productId: string | null) {
  const singleProduct = process.env.KIWIFY_PRODUCT_ID?.trim();
  const allowedProducts = process.env.KIWIFY_ALLOWED_PRODUCT_IDS?.split(",").map((item) => item.trim()).filter(Boolean) ?? [];
  const allowed = [...allowedProducts, singleProduct].filter(Boolean);

  if (!allowed.length) return true;
  return !!productId && allowed.includes(productId);
}

export function validateKiwifySecret(request: Request) {
  const expected = process.env.KIWIFY_WEBHOOK_SECRET;
  if (!expected) return false;

  const url = new URL(request.url);
  const provided =
    request.headers.get("x-kiwify-webhook-secret") ??
    request.headers.get("x-webhook-secret") ??
    request.headers.get("authorization")?.replace(/^Bearer\s+/i, "") ??
    url.searchParams.get("token") ??
    url.searchParams.get("secret");

  return provided === expected;
}
