"use client";

import { createClient } from "@/lib/supabase/client";
import { ArrowRight, LockKeyhole, Mail, ShieldCheck, Wallet } from "lucide-react";
import { useSearchParams } from "next/navigation";
import type { FormEvent } from "react";
import { useState } from "react";

export default function LoginPage() {
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? "/dashboard";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState<"password" | "magic">("password");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setMessage("");

    const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? window.location.origin;
    const redirectTo = `${appUrl.replace(/\/$/, "")}/auth/callback`;

    console.log("[Supabase magic link debug]", {
      NEXT_PUBLIC_APP_URL: process.env.NEXT_PUBLIC_APP_URL,
      redirectTo,
      mode,
    });

    const supabase = createClient();

    const { error } =
      mode === "magic"
        ? await supabase.auth.signInWithOtp({
            email,
            options: { emailRedirectTo: redirectTo },
          })
        : await supabase.auth.signInWithPassword({
            email,
            password,
          });

    setLoading(false);

    if (error) {
      setMessage(error.message);
      return;
    }

    if (mode === "magic") {
      setMessage("Enviamos um link de acesso para o seu e-mail.");
      return;
    }

    window.location.href = next;
  }

  return (
    <main className="login-shell">
      <section className="login-hero">
        <div className="brand">
          <div className="brand-mark">
            <Wallet size={22} />
          </div>
          <div>
            <strong>Plano Anti-Dívida</strong>
            <span>Painel financeiro premium</span>
          </div>
        </div>
        <div>
          <p className="eyebrow">Acesso seguro</p>
          <h1>Entre para organizar sua vida financeira</h1>
          <p>
            Acesse seu painel, acompanhe dívidas, metas, gastos e o desafio de
            7 dias em qualquer dispositivo.
          </p>
        </div>
        <div className="login-benefits">
          <span><ShieldCheck size={18} /> Dados protegidos por login</span>
          <span><LockKeyhole size={18} /> Painel liberado por conta</span>
          <span><Mail size={18} /> Acesso por e-mail</span>
        </div>
      </section>

      <section className="login-card">
        <div className="section-heading">
          <h2>Entrar no painel</h2>
          <p>Use o e-mail cadastrado na sua compra.</p>
        </div>

        <div className="login-tabs">
          <button className={mode === "password" ? "active" : ""} onClick={() => setMode("password")}>
            Senha
          </button>
          <button className={mode === "magic" ? "active" : ""} onClick={() => setMode("magic")}>
            Link por e-mail
          </button>
        </div>

        <form className="login-form" onSubmit={signIn}>
          <label>
            <span>E-mail</span>
            <input
              type="email"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="seuemail@exemplo.com"
            />
          </label>

          {mode === "password" && (
            <label>
              <span>Senha</span>
              <input
                type="password"
                required
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Sua senha"
              />
            </label>
          )}

          <button className="primary-button" type="submit" disabled={loading}>
            {loading ? "Entrando..." : "Acessar painel"}
            <ArrowRight size={18} />
          </button>
        </form>

        {message && <p className="login-message">{message}</p>}
      </section>
    </main>
  );
}
