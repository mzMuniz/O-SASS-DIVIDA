type AccessEmailInput = {
  to: string;
  name: string | null;
};

export async function sendAccessEmail({ to, name }: AccessEmailInput) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  const appUrl = process.env.NEXT_PUBLIC_APP_URL;

  if (!apiKey || !from || !appUrl) {
    throw new Error("Missing Resend environment variables.");
  }

  const loginUrl = `${appUrl.replace(/\/$/, "")}/login`;
  const displayName = name?.trim() || "Tudo certo";

  const subject = "Seu acesso ao Plano Anti-Dívida foi liberado";
  const text = [
    `Olá, ${displayName}.`,
    "",
    "Seu acesso ao Plano Anti-Dívida foi liberado.",
    "",
    `Acesse: ${loginUrl}`,
    "",
    "Use o mesmo e-mail da compra para acessar sua conta.",
    "",
    "Se você ainda não tiver senha, use a opção de link por e-mail na página de login.",
  ].join("\n");

  const html = `
    <div style="font-family: Arial, sans-serif; color: #14231c; line-height: 1.6;">
      <h1 style="color: #0b3a53;">Seu acesso ao Plano Anti-Dívida foi liberado</h1>
      <p>Olá, ${displayName}.</p>
      <p>Seu acesso ao painel financeiro foi liberado com sucesso.</p>
      <p>
        <a href="${loginUrl}" style="display: inline-block; background: #0f5132; color: #ffffff; padding: 12px 18px; border-radius: 8px; text-decoration: none; font-weight: 700;">
          Acessar meu painel
        </a>
      </p>
      <p>Use o mesmo e-mail da compra para acessar sua conta.</p>
      <p>Se você ainda não tiver senha, use a opção de link por e-mail na página de login.</p>
    </div>
  `;

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      authorization: `Bearer ${apiKey}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      from,
      to,
      subject,
      text,
      html,
    }),
  });

  const result = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(`Resend error: ${JSON.stringify(result)}`);
  }

  return result;
}
