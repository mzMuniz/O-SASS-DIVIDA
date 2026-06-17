# Plano Tecnico - Login, Acesso Pago e Kiwify

## Status

Implementacao pausada a pedido do usuario.

O usuario vai configurar Supabase, Resend ou Brevo, Kiwify e Vercel antes de continuar. Nenhum codigo de autenticacao, banco, webhook ou pagamento deve ser implementado ate que as variaveis de ambiente sejam fornecidas.

## Objetivo

Transformar o painel financeiro "Plano Anti-Divida" em um produto pago com:

- Login.
- Banco de dados por usuario.
- Acesso protegido.
- Liberacao automatica apos compra aprovada na Kiwify.
- Bloqueio de acesso em reembolso ou cancelamento.
- Envio automatico de e-mail com link de acesso.
- Deploy na Vercel.

## Stack Atual

- Next.js 16.2.9.
- React 19.
- TypeScript.
- CSS global proprio.
- Recharts.
- Lucide React.
- Framer Motion.
- LocalStorage.
- Sem backend.
- Sem autenticacao.

## Persistencia Atual

Hoje os dados ficam no navegador em `localStorage`, dentro de `src/app/page.tsx`.

Chaves usadas:

- `plano-anti-divida-data`: receitas, despesas, dividas, metas, plano de 90 dias e desafio de 7 dias.
- `plano-anti-divida-onboarding`: controla se o onboarding ja foi visto.

## Arquivos a Alterar

- `package.json`
- `src/app/page.tsx`
- `src/app/layout.tsx`
- `src/app/globals.css`, apenas se houver ajustes visuais.

## Arquivos a Criar

- `src/app/login/page.tsx`
- `src/app/dashboard/page.tsx`
- `src/app/auth/callback/route.ts`
- `src/app/api/kiwify-webhook/route.ts`
- `src/lib/supabase/client.ts`
- `src/lib/supabase/server.ts`
- `src/lib/supabase/admin.ts`
- `src/lib/database.ts`
- `src/lib/email.ts`
- `src/lib/kiwify.ts`
- `middleware.ts`
- `supabase/migrations/*.sql`
- `.env.local`

## Dependencias Novas

Recomendadas:

- `@supabase/supabase-js`
- `@supabase/ssr`
- `zod`
- `resend`

Alternativa se o usuario preferir Brevo:

- `@getbrevo/brevo` no lugar de `resend`

Recomendacao atual: usar Resend pela simplicidade do fluxo transacional.

## Variaveis de Ambiente Necessarias

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

KIWIFY_WEBHOOK_SECRET=
KIWIFY_PRODUCT_ID=

RESEND_API_KEY=
RESEND_FROM_EMAIL=

NEXT_PUBLIC_APP_URL=
```

Possiveis extras:

```env
SUPABASE_JWT_SECRET=
BREVO_API_KEY=
BREVO_FROM_EMAIL=
```

## Plano de Implementacao

1. Preparar Supabase
   - Criar tabelas: `profiles`, `purchases`, `incomes`, `fixed_expenses`, `variable_expenses`, `debts`, `financial_goals`, `plan_tasks`, `challenge_progress`.

2. Ativar seguranca por usuario
   - Adicionar `user_id` em todas as tabelas financeiras.
   - Configurar RLS para cada usuario ver apenas seus proprios dados.

3. Criar login
   - Criar `/login` com Supabase Auth.
   - Usar fluxo de senha ou link magico, conforme configuracao final.

4. Proteger painel
   - Mover o painel atual para `/dashboard`.
   - Impedir acesso sem sessao ativa.

5. Trocar LocalStorage por banco
   - Substituir leitura e escrita local por Supabase.
   - Manter dados de exemplo apenas como demonstracao inicial por usuario, se aplicavel.

6. Criar webhook Kiwify
   - Criar `/api/kiwify-webhook`.
   - Validar segredo/token do webhook.
   - Tratar compra aprovada, reembolso e cancelamento.

7. Liberar acesso automaticamente
   - Compra aprovada cria ou localiza usuario no Supabase.
   - Registra compra ativa.
   - Envia e-mail com link de acesso ou criacao de senha.

8. Bloquear acesso
   - Reembolso ou cancelamento marca compra como inativa.
   - Middleware e carregamento do dashboard bloqueiam usuarios sem compra ativa.

9. E-mail automatico
   - Enviar e-mail via Resend, ou Brevo se escolhido depois.
   - Usar remetente validado.

10. Testes
    - Login.
    - Acesso bloqueado sem sessao.
    - Acesso bloqueado sem compra ativa.
    - Compra aprovada simulada.
    - Cancelamento/reembolso simulado.
    - Dados isolados por usuario.
    - Responsividade mobile.

## Informacoes Que o Usuario Vai Fornecer

- URL do projeto Supabase.
- Supabase anon key.
- Supabase service role key.
- Segredo/token do webhook da Kiwify.
- Product ID da Kiwify.
- Chave da Resend ou Brevo.
- E-mail remetente validado.
- URL final do app na Vercel.
