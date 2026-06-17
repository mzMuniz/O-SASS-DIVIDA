"use client";

import { useState } from "react";
import { Send, RotateCcw, Wallet } from "lucide-react";

type WebhookResult = {
  ok: boolean;
  status: number;
  sent_payload?: unknown;
  webhook_response?: unknown;
  error?: string;
};

export default function WebhookTestPage() {
  const [email, setEmail] = useState("comprador@teste.com");
  const [name, setName] = useState("Comprador Teste");
  const [orderId, setOrderId] = useState(`pedido_teste_${Date.now()}`);
  const [loading, setLoading] = useState<"approved" | "refund" | null>(null);
  const [result, setResult] = useState<WebhookResult | null>(null);

  async function simulate(action: "approved" | "refund") {
    setLoading(action);
    setResult(null);

    const response = await fetch("/api/webhook-test", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, name, orderId, action }),
    });

    const json = await response.json();
    setResult(json);
    setLoading(null);
  }

  return (
    <main className="webhook-test-shell">
      <section className="webhook-test-card">
        <div className="brand">
          <div className="brand-mark">
            <Wallet size={22} />
          </div>
          <div>
            <strong>Plano Anti-Divida</strong>
            <span>Teste de webhook Kiwify</span>
          </div>
        </div>

        <div className="section-heading">
          <h2>Simular webhook</h2>
          <p>Use esta tela temporaria para testar compra aprovada e reembolso sem terminal.</p>
        </div>

        <div className="webhook-test-form">
          <label>
            <span>Email</span>
            <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" />
          </label>

          <label>
            <span>Nome</span>
            <input value={name} onChange={(event) => setName(event.target.value)} />
          </label>

          <label>
            <span>Order ID</span>
            <input value={orderId} onChange={(event) => setOrderId(event.target.value)} />
          </label>
        </div>

        <div className="webhook-test-actions">
          <button className="primary-button" onClick={() => simulate("approved")} disabled={!!loading}>
            <Send size={18} />
            {loading === "approved" ? "Enviando..." : "Simular Compra Aprovada"}
          </button>
          <button className="danger-button" onClick={() => simulate("refund")} disabled={!!loading}>
            <RotateCcw size={18} />
            {loading === "refund" ? "Enviando..." : "Simular Reembolso"}
          </button>
        </div>

        {result && (
          <pre className={result.ok ? "webhook-result success" : "webhook-result error"}>
            {JSON.stringify(result, null, 2)}
          </pre>
        )}
      </section>
    </main>
  );
}
