"use client";

import { motion } from "framer-motion";
import { createClient } from "@/lib/supabase/client";
import {
  AlertTriangle,
  ArrowDownCircle,
  ArrowUpCircle,
  BarChart3,
  CalendarCheck,
  CheckCircle2,
  Download,
  Edit3,
  Flag,
  Goal,
  Home,
  LineChart,
  LogOut,
  PiggyBank,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Trash2,
  Wallet,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Income = {
  id: string;
  date: string;
  source: string;
  category: string;
  value: number;
  note: string;
};

type FixedExpense = {
  id: string;
  category: string;
  value: number;
  dueDay: string;
  status: "pago" | "pendente" | "atrasado";
};

type VariableExpense = {
  id: string;
  date: string;
  category: string;
  value: number;
  note: string;
};

type Debt = {
  id: string;
  creditor: string;
  total: number;
  installment: number;
  remaining: number;
  interest: number;
  status: "em dia" | "atrasada" | "negociando" | "quitada";
  priority: "alta" | "media" | "baixa";
  dueDate: string;
};

type FinancialGoal = {
  id: string;
  name: string;
  target: number;
  current: number;
  deadline: string;
  category: string;
};

type PlanTask = {
  id: string;
  month: 1 | 2 | 3;
  objective: string;
  task: string;
  status: "nao iniciado" | "em andamento" | "concluido";
  note: string;
};

type ChallengeDay = {
  id: string;
  day: number;
  title: string;
  objective: string;
  tasks: { label: string; done: boolean }[];
  note: string;
  completed: boolean;
};

type AppData = {
  incomes: Income[];
  fixedExpenses: FixedExpense[];
  variableExpenses: VariableExpense[];
  debts: Debt[];
  goals: FinancialGoal[];
  plan: PlanTask[];
  challenge: ChallengeDay[];
};

type SectionId =
  | "dashboard"
  | "receitas"
  | "fixas"
  | "variaveis"
  | "dividas"
  | "metas"
  | "plano"
  | "desafio"
  | "diagnostico"
  | "exportar";

const money = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

const palette = ["#0f5132", "#0b3a53", "#b58b24", "#2f7f6f", "#8a5f13", "#6b7280"];

const emptyData: AppData = {
  incomes: [],
  fixedExpenses: [],
  variableExpenses: [],
  debts: [],
  goals: [],
  plan: [],
  challenge: [],
};

const seedData: AppData = {
  incomes: [
    { id: "inc-1", date: "2026-06-05", source: "Salario CLT", category: "salario", value: 4200, note: "Pagamento mensal" },
    { id: "inc-2", date: "2026-06-12", source: "Projeto freelance", category: "freelance", value: 850, note: "Identidade visual" },
    { id: "inc-3", date: "2026-06-14", source: "Venda de celular usado", category: "venda", value: 600, note: "Entrada extra" },
  ],
  fixedExpenses: [
    { id: "fix-1", category: "aluguel", value: 1450, dueDay: "10", status: "pago" },
    { id: "fix-2", category: "internet", value: 119.9, dueDay: "15", status: "pendente" },
    { id: "fix-3", category: "luz", value: 238.4, dueDay: "18", status: "pendente" },
    { id: "fix-4", category: "transporte", value: 320, dueDay: "05", status: "pago" },
    { id: "fix-5", category: "faculdade", value: 690, dueDay: "12", status: "atrasado" },
  ],
  variableExpenses: [
    { id: "var-1", date: "2026-06-02", category: "mercado", value: 475.8, note: "Compra do mes" },
    { id: "var-2", date: "2026-06-04", category: "delivery", value: 86.5, note: "Jantar de sexta" },
    { id: "var-3", date: "2026-06-07", category: "farmacia", value: 74.2, note: "Medicamentos" },
    { id: "var-4", date: "2026-06-09", category: "lazer", value: 130, note: "Cinema e lanche" },
    { id: "var-5", date: "2026-06-11", category: "compras por impulso", value: 219.9, note: "Itens nao planejados" },
    { id: "var-6", date: "2026-06-13", category: "transporte", value: 68, note: "Aplicativo" },
  ],
  debts: [
    { id: "debt-1", creditor: "Cartao Banco Azul", total: 3860, installment: 520, remaining: 7, interest: 12.9, status: "atrasada", priority: "alta", dueDate: "2026-06-20" },
    { id: "debt-2", creditor: "Emprestimo pessoal", total: 6200, installment: 410, remaining: 15, interest: 4.2, status: "em dia", priority: "media", dueDate: "2026-06-25" },
    { id: "debt-3", creditor: "Loja de moveis", total: 980, installment: 196, remaining: 5, interest: 1.8, status: "negociando", priority: "baixa", dueDate: "2026-06-28" },
  ],
  goals: [
    { id: "goal-1", name: "Reserva de emergencia", target: 6000, current: 1850, deadline: "2026-12-31", category: "reserva" },
    { id: "goal-2", name: "Quitar cartao", target: 3860, current: 900, deadline: "2026-09-30", category: "quitar divida" },
  ],
  plan: [
    { id: "plan-1", month: 1, objective: "Cortar vazamentos", task: "Cancelar duas assinaturas pouco usadas", status: "concluido", note: "Economia estimada de R$ 89,80" },
    { id: "plan-2", month: 1, objective: "Organizar contas", task: "Registrar todos os gastos por categoria", status: "em andamento", note: "Revisar toda sexta" },
    { id: "plan-3", month: 2, objective: "Negociar dividas", task: "Ligar para o banco do cartao", status: "nao iniciado", note: "Pedir desconto para quitar" },
    { id: "plan-4", month: 3, objective: "Criar reserva", task: "Separar R$ 300 no inicio do mes", status: "nao iniciado", note: "Automatizar transferencia" },
  ],
  challenge: [],
};

const challengeTemplate: ChallengeDay[] = [
  {
    id: "day-1",
    day: 1,
    title: "Descubra para onde seu dinheiro esta indo",
    objective: "Mapear gastos recentes e encontrar despesas invisiveis.",
    completed: true,
    note: "Delivery e pequenas compras apareceram muito.",
    tasks: [
      { label: "Anotei todos os gastos dos ultimos 30 dias", done: true },
      { label: "Separei os gastos por categoria", done: true },
      { label: "Identifiquei pelo menos 3 gastos invisiveis", done: true },
      { label: "Somei o total de gastos do mes", done: true },
    ],
  },
  {
    id: "day-2",
    day: 2,
    title: "Faca seu Raio-X Financeiro",
    objective: "Entender entradas, saidas e saldo real.",
    completed: true,
    note: "Saldo positivo, mas renda muito comprometida.",
    tasks: [
      { label: "Somei todo dinheiro que entra", done: true },
      { label: "Somei todos os gastos fixos", done: true },
      { label: "Somei os gastos variaveis", done: true },
      { label: "Descobri se estou no positivo ou negativo", done: true },
    ],
  },
  {
    id: "day-3",
    day: 3,
    title: "Corte os Vazamentos de Dinheiro",
    objective: "Escolher cortes simples para liberar caixa.",
    completed: false,
    note: "",
    tasks: [
      { label: "Encontrei 10 possiveis vazamentos", done: true },
      { label: "Escolhi 1 gasto para eliminar", done: true },
      { label: "Escolhi 1 gasto para reduzir", done: false },
      { label: "Escolhi 1 gasto para substituir", done: false },
    ],
  },
  {
    id: "day-4",
    day: 4,
    title: "Organize Suas Dividas",
    objective: "Listar credores, juros e atrasos.",
    completed: false,
    note: "",
    tasks: [
      { label: "Listei todas as dividas", done: false },
      { label: "Anotei valor total de cada divida", done: false },
      { label: "Identifiquei quais estao atrasadas", done: false },
      { label: "Identifiquei quais tem juros perigosos", done: false },
    ],
  },
  {
    id: "day-5",
    day: 5,
    title: "Monte Seu Plano de Pagamento",
    objective: "Definir a divida foco e o valor possivel.",
    completed: false,
    note: "",
    tasks: [
      { label: "Escolhi meu metodo de pagamento", done: false },
      { label: "Defini minha divida foco", done: false },
      { label: "Calculei quanto posso pagar este mes", done: false },
      { label: "Defini uma data para agir", done: false },
    ],
  },
  {
    id: "day-6",
    day: 6,
    title: "Organize Seu Proximo Salario",
    objective: "Planejar o dinheiro antes de gastar.",
    completed: false,
    note: "",
    tasks: [
      { label: "Planejei meu proximo salario", done: false },
      { label: "Separei gastos essenciais", done: false },
      { label: "Separei valor para dividas", done: false },
      { label: "Defini limite para gastos livres", done: false },
    ],
  },
  {
    id: "day-7",
    day: 7,
    title: "Crie Seu Plano de 90 Dias",
    objective: "Transformar organizacao em plano pratico.",
    completed: false,
    note: "",
    tasks: [
      { label: "Escolhi uma meta para 90 dias", done: false },
      { label: "Defini acoes para mes 1, mes 2 e mes 3", done: false },
      { label: "Escrevi meu compromisso financeiro", done: false },
    ],
  },
];

seedData.challenge = challengeTemplate;

const sections: { id: SectionId; label: string; icon: React.ElementType }[] = [
  { id: "dashboard", label: "Início", icon: Home },
  { id: "receitas", label: "Receitas", icon: ArrowUpCircle },
  { id: "fixas", label: "Fixas", icon: ShieldCheck },
  { id: "variaveis", label: "Variáveis", icon: ArrowDownCircle },
  { id: "dividas", label: "Dívidas", icon: AlertTriangle },
  { id: "metas", label: "Metas", icon: Goal },
  { id: "plano", label: "90 dias", icon: CalendarCheck },
  { id: "desafio", label: "7 dias", icon: CheckCircle2 },
  { id: "diagnostico", label: "Diagnóstico", icon: Sparkles },
  { id: "exportar", label: "Exportar", icon: Download },
];

function toNumber(value: FormDataEntryValue | null) {
  return Number(String(value ?? "0").replace(",", ".")) || 0;
}

function pct(current: number, target: number) {
  if (!target) return 0;
  return Math.min(100, Math.round((current / target) * 100));
}

function goalMessage(value: number) {
  if (value <= 25) return "Você começou. Continue.";
  if (value <= 50) return "Você já está avançando.";
  if (value <= 75) return "Você está mais perto do objetivo.";
  return "Falta pouco para concluir.";
}

function debtAdvice(debt: Debt) {
  if (debt.status === "atrasada" || debt.interest >= 6) return "Prioridade alta: resolva esta dívida antes que ela cresça.";
  if (debt.total <= 1200) return "Método Bola de Neve: quitar uma dívida pequena pode dar tração.";
  if (debt.interest >= 4) return "Priorizar juros altos primeiro pode reduzir perdas.";
  return "Mantenha em dia e acompanhe o vencimento.";
}

type DbRecord = Record<string, any>;
type Profile = {
  user_id: string;
  email: string | null;
  demo_seeded: boolean;
  onboarding_completed: boolean;
};

const tableByKey: Record<keyof AppData, string> = {
  incomes: "incomes",
  fixedExpenses: "fixed_expenses",
  variableExpenses: "variable_expenses",
  debts: "debts",
  goals: "financial_goals",
  plan: "plan_tasks",
  challenge: "challenge_progress",
};

function blankChallenge() {
  return challengeTemplate.map((day) => ({
    ...day,
    completed: false,
    note: "",
    tasks: day.tasks.map((task) => ({ ...task, done: false })),
  }));
}

function hasFinancialData(data: AppData) {
  return Object.values(data).some((items) => items.length > 0);
}

function mapIncome(row: DbRecord): Income {
  return { id: row.id, date: row.date ?? "", source: row.source ?? "", category: row.category ?? "outros", value: Number(row.value ?? 0), note: row.note ?? "" };
}

function mapFixed(row: DbRecord): FixedExpense {
  return { id: row.id, category: row.category ?? "outros", value: Number(row.value ?? 0), dueDay: row.due_day ?? "", status: row.status ?? "pendente" };
}

function mapVariable(row: DbRecord): VariableExpense {
  return { id: row.id, date: row.date ?? "", category: row.category ?? "outros", value: Number(row.value ?? 0), note: row.note ?? "" };
}

function mapDebt(row: DbRecord): Debt {
  return {
    id: row.id,
    creditor: row.creditor ?? "",
    total: Number(row.total ?? 0),
    installment: Number(row.installment ?? 0),
    remaining: Number(row.remaining ?? 0),
    interest: Number(row.interest ?? 0),
    status: row.status ?? "em dia",
    priority: row.priority ?? "media",
    dueDate: row.due_date ?? "",
  };
}

function mapGoal(row: DbRecord): FinancialGoal {
  return { id: row.id, name: row.name ?? "", target: Number(row.target ?? 0), current: Number(row.current ?? 0), deadline: row.deadline ?? "", category: row.category ?? "outro" };
}

function mapPlan(row: DbRecord): PlanTask {
  return { id: row.id, month: Number(row.month ?? 1) as PlanTask["month"], objective: row.objective ?? "", task: row.task ?? "", status: row.status ?? "nao iniciado", note: row.note ?? "" };
}

function mapChallenge(row: DbRecord): ChallengeDay {
  return { id: row.id, day: Number(row.day ?? 1), title: row.title ?? "", objective: row.objective ?? "", tasks: Array.isArray(row.tasks) ? row.tasks : [], note: row.note ?? "", completed: Boolean(row.completed) };
}

async function ensureProfile(supabase: ReturnType<typeof createClient>, userId: string, email?: string | null) {
  const { data: existing, error } = await supabase
    .from("profiles")
    .select("user_id,email,demo_seeded,onboarding_completed")
    .eq("user_id", userId)
    .maybeSingle();

  if (error) throw error;
  if (existing) return existing as Profile;

  const { data: created, error: createError } = await supabase
    .from("profiles")
    .insert({ user_id: userId, email })
    .select("user_id,email,demo_seeded,onboarding_completed")
    .single();

  if (createError) throw createError;
  return created as Profile;
}

async function loadFinancialData(supabase: ReturnType<typeof createClient>): Promise<AppData> {
  const [incomes, fixed, variable, debts, goals, plan, challenge] = await Promise.all([
    supabase.from("incomes").select("*").order("date", { ascending: false }),
    supabase.from("fixed_expenses").select("*").order("created_at", { ascending: false }),
    supabase.from("variable_expenses").select("*").order("date", { ascending: false }),
    supabase.from("debts").select("*").order("created_at", { ascending: false }),
    supabase.from("financial_goals").select("*").order("created_at", { ascending: false }),
    supabase.from("plan_tasks").select("*").order("month", { ascending: true }),
    supabase.from("challenge_progress").select("*").order("day", { ascending: true }),
  ]);

  const firstError = [incomes, fixed, variable, debts, goals, plan, challenge].find((result) => result.error)?.error;
  if (firstError) throw firstError;

  return {
    incomes: ((incomes.data ?? []) as DbRecord[]).map(mapIncome),
    fixedExpenses: ((fixed.data ?? []) as DbRecord[]).map(mapFixed),
    variableExpenses: ((variable.data ?? []) as DbRecord[]).map(mapVariable),
    debts: ((debts.data ?? []) as DbRecord[]).map(mapDebt),
    goals: ((goals.data ?? []) as DbRecord[]).map(mapGoal),
    plan: ((plan.data ?? []) as DbRecord[]).map(mapPlan),
    challenge: ((challenge.data ?? []) as DbRecord[]).map(mapChallenge),
  };
}

async function seedDemoData(supabase: ReturnType<typeof createClient>, userId: string) {
  const inserts = await Promise.all([
    supabase.from("incomes").insert(seedData.incomes.map(({ id, ...item }) => ({ ...item, user_id: userId }))),
    supabase.from("fixed_expenses").insert(seedData.fixedExpenses.map(({ id, dueDay, ...item }) => ({ ...item, due_day: dueDay, user_id: userId }))),
    supabase.from("variable_expenses").insert(seedData.variableExpenses.map(({ id, ...item }) => ({ ...item, user_id: userId }))),
    supabase.from("debts").insert(seedData.debts.map(({ id, dueDate, ...item }) => ({ ...item, due_date: dueDate, user_id: userId }))),
    supabase.from("financial_goals").insert(seedData.goals.map(({ id, ...item }) => ({ ...item, user_id: userId }))),
    supabase.from("plan_tasks").insert(seedData.plan.map(({ id, ...item }) => ({ ...item, user_id: userId }))),
    supabase.from("challenge_progress").insert(seedData.challenge.map(({ id, ...item }) => ({ ...item, user_id: userId }))),
  ]);

  const firstError = inserts.find((result) => result.error)?.error;
  if (firstError) throw firstError;

  const { error } = await supabase.from("profiles").update({ demo_seeded: true }).eq("user_id", userId);
  if (error) throw error;
}

export default function HomePage() {
  const [data, setData] = useState<AppData>(emptyData);
  const [active, setActive] = useState<SectionId>("dashboard");
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [variableFilter, setVariableFilter] = useState("todos");

  useEffect(() => {
    async function load() {
      const supabase = createClient();
      const {
        data: { user },
        error: userError,
      } = await supabase.auth.getUser();

      if (userError || !user) {
        window.location.href = "/login?next=/dashboard";
        return;
      }

      setUserId(user.id);

      try {
        const profile = await ensureProfile(supabase, user.id, user.email);
        let nextData = await loadFinancialData(supabase);

        if (!profile.demo_seeded && !hasFinancialData(nextData)) {
          await seedDemoData(supabase, user.id);
          nextData = await loadFinancialData(supabase);
        }

        if (profile.demo_seeded && !nextData.challenge.length) {
          const blankRows = blankChallenge();
          await supabase.from("challenge_progress").insert(blankRows.map(({ id, ...item }) => ({ ...item, user_id: user.id })));
          nextData = await loadFinancialData(supabase);
        }

        setData(nextData);
        setShowOnboarding(!profile.onboarding_completed);
      } catch (error) {
        console.error(error);
        setData(emptyData);
      } finally {
        setLoaded(true);
      }
    }

    void load();
  }, []);

  const totals = useMemo(() => {
    const income = data.incomes.reduce((sum, item) => sum + item.value, 0);
    const fixed = data.fixedExpenses.reduce((sum, item) => sum + item.value, 0);
    const variable = data.variableExpenses.reduce((sum, item) => sum + item.value, 0);
    const expenses = fixed + variable;
    const debt = data.debts.filter((item) => item.status !== "quitada").reduce((sum, item) => sum + item.total, 0);
    const installments = data.debts.filter((item) => item.status !== "quitada").reduce((sum, item) => sum + item.installment, 0);
    const committed = income ? Math.round(((expenses + installments) / income) * 100) : 0;
    return {
      income,
      fixed,
      variable,
      expenses,
      balance: income - expenses - installments,
      debt,
      installments,
      committed,
      savings: Math.max(0, income - expenses - installments),
    };
  }, [data]);

  const categoryData = useMemo(() => {
    const map = new Map<string, number>();
    data.fixedExpenses.forEach((item) => map.set(item.category, (map.get(item.category) ?? 0) + item.value));
    data.variableExpenses.forEach((item) => map.set(item.category, (map.get(item.category) ?? 0) + item.value));
    return Array.from(map.entries()).map(([name, value]) => ({ name, value }));
  }, [data.fixedExpenses, data.variableExpenses]);

  const biggestVariable = useMemo(() => {
    const map = new Map<string, number>();
    data.variableExpenses.forEach((item) => map.set(item.category, (map.get(item.category) ?? 0) + item.value));
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1])[0];
  }, [data.variableExpenses]);

  const urgentDebt = useMemo(() => {
    return [...data.debts]
      .filter((item) => item.status !== "quitada")
      .sort((a, b) => {
        const score = (d: Debt) => (d.status === "atrasada" ? 100 : 0) + d.interest * 5 + (d.priority === "alta" ? 20 : 0);
        return score(b) - score(a);
      })[0];
  }, [data.debts]);

  const monthlyEvolution = [
    { month: "Abr", receitas: Math.max(0, totals.income - 640), despesas: Math.max(0, totals.expenses + 320) },
    { month: "Mai", receitas: Math.max(0, totals.income - 260), despesas: Math.max(0, totals.expenses + 140) },
    { month: "Jun", receitas: totals.income, despesas: totals.expenses },
  ];

  const filteredVariables = variableFilter === "todos" ? data.variableExpenses : data.variableExpenses.filter((item) => item.category === variableFilter);
  const variableCategories = Array.from(new Set(data.variableExpenses.map((item) => item.category)));
  const challengeProgress = pct(data.challenge.filter((day) => day.completed).length, data.challenge.length || 7);
  const planProgress = pct(data.plan.filter((item) => item.status === "concluido").length, data.plan.length || 1);

  async function enterPanel() {
    if (userId) {
      const supabase = createClient();
      await supabase.from("profiles").update({ onboarding_completed: true }).eq("user_id", userId);
    }
    setShowOnboarding(false);
  }

  async function resetAll() {
    const ok = window.confirm("Tem certeza que deseja apagar todos os dados? Essa ação remove os exemplos e deixa o painel vazio para você começar do zero.");
    if (!ok || !userId) return;
    const supabase = createClient();
    const blank = { ...emptyData, challenge: blankChallenge() };
    const deletions = await Promise.all([
      supabase.from("incomes").delete().eq("user_id", userId),
      supabase.from("fixed_expenses").delete().eq("user_id", userId),
      supabase.from("variable_expenses").delete().eq("user_id", userId),
      supabase.from("debts").delete().eq("user_id", userId),
      supabase.from("financial_goals").delete().eq("user_id", userId),
      supabase.from("plan_tasks").delete().eq("user_id", userId),
      supabase.from("challenge_progress").delete().eq("user_id", userId),
    ]);
    const firstError = deletions.find((result) => result.error)?.error;
    if (firstError) {
      console.error(firstError);
      return;
    }

    const { data: challengeRows, error: challengeError } = await supabase
      .from("challenge_progress")
      .insert(blank.challenge.map(({ id, ...item }) => ({ ...item, user_id: userId })))
      .select("*")
      .order("day", { ascending: true });

    if (challengeError) {
      console.error(challengeError);
      return;
    }

    await supabase.from("profiles").update({ demo_seeded: true, onboarding_completed: true }).eq("user_id", userId);
    blank.challenge = ((challengeRows ?? []) as DbRecord[]).map(mapChallenge);
    setData(blank);
    setShowOnboarding(false);
    setActive("dashboard");
  }

  async function signOut() {
    const supabase = createClient();
    await supabase.auth.signOut();
    window.location.href = "/login";
  }

  async function removeItem<K extends keyof AppData>(key: K, id: string) {
    const supabase = createClient();
    const { error } = await supabase.from(tableByKey[key]).delete().eq("id", id);
    if (error) {
      console.error(error);
      return;
    }
    setData((current) => ({ ...current, [key]: (current[key] as { id: string }[]).filter((item) => item.id !== id) }));
  }

  async function addOrUpdateIncome(form: FormData) {
    if (!userId) return;
    const supabase = createClient();
    const payload = {
      user_id: userId,
      date: String(form.get("date") || ""),
      source: String(form.get("source") || ""),
      category: String(form.get("category") || "outros"),
      value: toNumber(form.get("value")),
      note: String(form.get("note") || ""),
    };
    const result = editId
      ? await supabase.from("incomes").update(payload).eq("id", editId).select("*").single()
      : await supabase.from("incomes").insert(payload).select("*").single();
    if (result.error) {
      console.error(result.error);
      return;
    }
    const item = mapIncome(result.data as DbRecord);
    setData((current) => ({ ...current, incomes: editId ? current.incomes.map((old) => (old.id === editId ? item : old)) : [item, ...current.incomes] }));
    setEditId(null);
  }

  async function addOrUpdateFixed(form: FormData) {
    if (!userId) return;
    const supabase = createClient();
    const payload = {
      user_id: userId,
      category: String(form.get("category") || "outros"),
      value: toNumber(form.get("value")),
      due_day: String(form.get("dueDay") || ""),
      status: String(form.get("status") || "pendente") as FixedExpense["status"],
    };
    const result = editId
      ? await supabase.from("fixed_expenses").update(payload).eq("id", editId).select("*").single()
      : await supabase.from("fixed_expenses").insert(payload).select("*").single();
    if (result.error) {
      console.error(result.error);
      return;
    }
    const item = mapFixed(result.data as DbRecord);
    setData((current) => ({ ...current, fixedExpenses: editId ? current.fixedExpenses.map((old) => (old.id === editId ? item : old)) : [item, ...current.fixedExpenses] }));
    setEditId(null);
  }

  async function addOrUpdateVariable(form: FormData) {
    if (!userId) return;
    const supabase = createClient();
    const payload = {
      user_id: userId,
      date: String(form.get("date") || ""),
      category: String(form.get("category") || "outros"),
      value: toNumber(form.get("value")),
      note: String(form.get("note") || ""),
    };
    const result = editId
      ? await supabase.from("variable_expenses").update(payload).eq("id", editId).select("*").single()
      : await supabase.from("variable_expenses").insert(payload).select("*").single();
    if (result.error) {
      console.error(result.error);
      return;
    }
    const item = mapVariable(result.data as DbRecord);
    setData((current) => ({ ...current, variableExpenses: editId ? current.variableExpenses.map((old) => (old.id === editId ? item : old)) : [item, ...current.variableExpenses] }));
    setEditId(null);
  }

  async function addOrUpdateDebt(form: FormData) {
    if (!userId) return;
    const supabase = createClient();
    const payload = {
      user_id: userId,
      creditor: String(form.get("creditor") || ""),
      total: toNumber(form.get("total")),
      installment: toNumber(form.get("installment")),
      remaining: toNumber(form.get("remaining")),
      interest: toNumber(form.get("interest")),
      status: String(form.get("status") || "em dia") as Debt["status"],
      priority: String(form.get("priority") || "media") as Debt["priority"],
      due_date: String(form.get("dueDate") || ""),
    };
    const result = editId
      ? await supabase.from("debts").update(payload).eq("id", editId).select("*").single()
      : await supabase.from("debts").insert(payload).select("*").single();
    if (result.error) {
      console.error(result.error);
      return;
    }
    const item = mapDebt(result.data as DbRecord);
    setData((current) => ({ ...current, debts: editId ? current.debts.map((old) => (old.id === editId ? item : old)) : [item, ...current.debts] }));
    setEditId(null);
  }

  async function addOrUpdateGoal(form: FormData) {
    if (!userId) return;
    const supabase = createClient();
    const payload = {
      user_id: userId,
      name: String(form.get("name") || ""),
      target: toNumber(form.get("target")),
      current: toNumber(form.get("current")),
      deadline: String(form.get("deadline") || ""),
      category: String(form.get("category") || "outro"),
    };
    const result = editId
      ? await supabase.from("financial_goals").update(payload).eq("id", editId).select("*").single()
      : await supabase.from("financial_goals").insert(payload).select("*").single();
    if (result.error) {
      console.error(result.error);
      return;
    }
    const item = mapGoal(result.data as DbRecord);
    setData((current) => ({ ...current, goals: editId ? current.goals.map((old) => (old.id === editId ? item : old)) : [item, ...current.goals] }));
    setEditId(null);
  }

  async function addPlan(form: FormData) {
    if (!userId) return;
    const supabase = createClient();
    const payload = {
      user_id: userId,
      month: Number(form.get("month") || 1) as PlanTask["month"],
      objective: String(form.get("objective") || ""),
      task: String(form.get("task") || ""),
      status: String(form.get("status") || "nao iniciado") as PlanTask["status"],
      note: String(form.get("note") || ""),
    };
    const result = await supabase.from("plan_tasks").insert(payload).select("*").single();
    if (result.error) {
      console.error(result.error);
      return;
    }
    const item = mapPlan(result.data as DbRecord);
    setData((current) => ({ ...current, plan: [item, ...current.plan] }));
  }

  async function updateChallenge(dayId: string, updater: (day: ChallengeDay) => ChallengeDay) {
    if (!userId) return;
    const currentDay = data.challenge.find((day) => day.id === dayId);
    if (!currentDay) return;

    const updatedDay = updater(currentDay);
    setData((current) => ({ ...current, challenge: current.challenge.map((day) => (day.id === dayId ? updatedDay : day)) }));

    const supabase = createClient();
    const { data: row, error } = await supabase
      .from("challenge_progress")
      .upsert(
        {
          id: updatedDay.id,
          user_id: userId,
          day: updatedDay.day,
          title: updatedDay.title,
          objective: updatedDay.objective,
          tasks: updatedDay.tasks,
          note: updatedDay.note,
          completed: updatedDay.completed,
        },
        { onConflict: "user_id,day" },
      )
      .select("*")
      .single();

    if (error) {
      console.error(error);
      return;
    }

    const savedDay = mapChallenge(row as DbRecord);
    setData((current) => ({ ...current, challenge: current.challenge.map((day) => (day.id === savedDay.id ? savedDay : day)) }));
  }

  function exportCsv() {
    const rows = [
      ["tipo", "descricao", "categoria", "valor", "data_status"],
      ...data.incomes.map((i) => ["receita", i.source, i.category, i.value, i.date]),
      ...data.fixedExpenses.map((i) => ["despesa fixa", i.category, i.category, i.value, i.status]),
      ...data.variableExpenses.map((i) => ["despesa variavel", i.note, i.category, i.value, i.date]),
      ...data.debts.map((i) => ["divida", i.creditor, i.priority, i.total, i.status]),
      ...data.goals.map((i) => ["meta", i.name, i.category, i.current, i.deadline]),
    ];
    const csv = rows.map((row) => row.map((cell) => `"${String(cell).replaceAll('"', '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "plano-anti-divida-dados.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  if (!loaded) return <main className="loading">Carregando seu painel...</main>;

  return (
    <main className="shell">
      {showOnboarding && <Onboarding onEnter={enterPanel} onReset={resetAll} />}

      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark"><Wallet size={22} /></div>
          <div>
            <strong>Plano Anti-Dívida</strong>
            <span>Painel de 7 dias</span>
          </div>
        </div>
        <nav className="nav-list" aria-label="Areas do painel">
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <button key={section.id} className={active === section.id ? "nav-item active" : "nav-item"} onClick={() => setActive(section.id)}>
                <Icon size={18} />
                <span>{section.label}</span>
              </button>
            );
          })}
        </nav>
        <button className="reset-button" onClick={resetAll}>
          <RotateCcw size={18} />
          Limpar Dados
        </button>
      </aside>

      <section className="workspace">
        <header className="topbar">
          <div>
            <p className="eyebrow">Painel financeiro interativo</p>
            <h1>Plano Anti-Dívida</h1>
            <span>Seu painel financeiro de 7 dias</span>
          </div>
          <div className="topbar-actions">
            <button className="gold-button" onClick={resetAll}>
              <RotateCcw size={18} />
              Começar do Zero
            </button>
            <button className="logout-button" onClick={signOut}>
              <LogOut size={18} />
              Sair
            </button>
          </div>
        </header>

        {active === "dashboard" && (
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="page-grid">
            <Summary totals={totals} />
            <DiagnosticBanner totals={totals} />
            <Card title="Gastos por categoria" icon={BarChart3} className="chart-card">
              <ChartEmpty show={!categoryData.length} />
              {!!categoryData.length && (
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie data={categoryData} dataKey="value" nameKey="name" innerRadius={62} outerRadius={96} paddingAngle={3}>
                      {categoryData.map((_, index) => <Cell key={index} fill={palette[index % palette.length]} />)}
                    </Pie>
                    <Tooltip formatter={(value) => money.format(Number(value))} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </Card>
            <Card title="Receitas x despesas" icon={LineChart} className="chart-card">
              <ResponsiveContainer width="100%" height={260}>
                <BarChart data={[{ name: "Mes atual", receitas: totals.income, despesas: totals.expenses }]}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(value) => money.format(Number(value))} />
                  <Bar dataKey="receitas" fill="#0f5132" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="despesas" fill="#b58b24" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </Card>
            <Card title="Evolucao mensal" icon={LineChart} className="wide-card">
              <ResponsiveContainer width="100%" height={260}>
                <AreaChart data={monthlyEvolution}>
                  <defs>
                    <linearGradient id="income" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0f5132" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#0f5132" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="expense" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#b58b24" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#b58b24" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={(value) => money.format(Number(value))} />
                  <Area type="monotone" dataKey="receitas" stroke="#0f5132" fill="url(#income)" strokeWidth={3} />
                  <Area type="monotone" dataKey="despesas" stroke="#b58b24" fill="url(#expense)" strokeWidth={3} />
                </AreaChart>
              </ResponsiveContainer>
            </Card>
            <Card title="Meta principal" icon={Flag} className="wide-card">
              {data.goals[0] ? <GoalRow goal={data.goals[0]} /> : <EmptyText text="Cadastre uma meta para acompanhar seu progresso." />}
            </Card>
          </motion.div>
        )}

        {active === "receitas" && (
          <EditorSection title="Receitas" description="Registre todo dinheiro que entra. Isso ajuda a saber seu limite real antes de gastar.">
            <SmartForm onSubmit={addOrUpdateIncome} fields={[
              ["date", "Data", "date"],
              ["source", "Fonte da receita", "text"],
              ["category", "Categoria", "select", "salario,freelance,bico,comissao,venda,extra,outros"],
              ["value", "Valor", "number"],
              ["note", "Observacao", "text"],
            ]} submit={editId ? "Salvar receita" : "Adicionar receita"} />
            <DataTable items={data.incomes} columns={["date", "source", "category", "value", "note"]} onEdit={setEditId} onDelete={(id) => removeItem("incomes", id)} />
          </EditorSection>
        )}

        {active === "fixas" && (
          <EditorSection title="Despesas Fixas" description="Anote contas que aparecem todo mes. Elas mostram quanto da renda ja tem destino certo.">
            <SmartForm onSubmit={addOrUpdateFixed} fields={[
              ["category", "Categoria", "select", "aluguel,luz,agua,internet,telefone,transporte,faculdade,financiamento,outros"],
              ["value", "Valor", "number"],
              ["dueDay", "Vencimento", "text"],
              ["status", "Status", "select", "pago,pendente,atrasado"],
            ]} submit={editId ? "Salvar despesa" : "Adicionar despesa"} />
            <DataTable items={data.fixedExpenses} columns={["category", "value", "dueDay", "status"]} onEdit={setEditId} onDelete={(id) => removeItem("fixedExpenses", id)} />
          </EditorSection>
        )}

        {active === "variaveis" && (
          <EditorSection title="Despesas Variaveis" description="Registre gastos do dia a dia. O filtro ajuda a descobrir onde cortar primeiro.">
            <SmartForm onSubmit={addOrUpdateVariable} fields={[
              ["date", "Data", "date"],
              ["category", "Categoria", "select", "mercado,delivery,farmacia,lazer,roupas,transporte,compras por impulso,outros"],
              ["value", "Valor", "number"],
              ["note", "Observacao", "text"],
            ]} submit={editId ? "Salvar gasto" : "Adicionar gasto"} />
            <div className="toolbar-line">
              <strong>Total variavel: {money.format(totals.variable)}</strong>
              <select value={variableFilter} onChange={(event) => setVariableFilter(event.target.value)}>
                <option value="todos">Todas as categorias</option>
                {variableCategories.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
              </select>
              <span>Maior consumo: {biggestVariable ? `${biggestVariable[0]} (${money.format(biggestVariable[1])})` : "sem dados"}</span>
            </div>
            <DataTable items={filteredVariables} columns={["date", "category", "value", "note"]} onEdit={setEditId} onDelete={(id) => removeItem("variableExpenses", id)} />
          </EditorSection>
        )}

        {active === "dividas" && (
          <EditorSection title="Controle de Dívidas" description="Liste credores, parcelas e juros. O painel indica o que merece prioridade.">
            <div className="metric-row">
              <MiniMetric label="Total de dívidas" value={money.format(totals.debt)} />
              <MiniMetric label="Parcelas do mes" value={money.format(totals.installments)} />
              <MiniMetric label="Atrasadas" value={String(data.debts.filter((d) => d.status === "atrasada").length)} />
            </div>
            <SmartForm onSubmit={addOrUpdateDebt} fields={[
              ["creditor", "Nome do credor", "text"],
              ["total", "Valor total", "number"],
              ["installment", "Valor da parcela", "number"],
              ["remaining", "Parcelas restantes", "number"],
              ["interest", "Juros estimado %", "number"],
              ["status", "Status", "select", "em dia,atrasada,negociando,quitada"],
              ["priority", "Prioridade", "select", "alta,media,baixa"],
              ["dueDate", "Data de vencimento", "date"],
            ]} submit={editId ? "Salvar dívida" : "Adicionar dívida"} />
            <div className="debt-grid">
              {data.debts.map((debt) => (
                <article className="debt-card" key={debt.id}>
                  <div>
                    <strong>{debt.creditor}</strong>
                    <span>{debt.status} | {debt.remaining} parcelas</span>
                  </div>
                  <b>{money.format(debt.total)}</b>
                  <p>{debtAdvice(debt)}</p>
                  <div className="row-actions">
                    <button onClick={() => setEditId(debt.id)}><Edit3 size={16} />Editar</button>
                    <button onClick={() => removeItem("debts", debt.id)}><Trash2 size={16} />Excluir</button>
                  </div>
                </article>
              ))}
            </div>
          </EditorSection>
        )}

        {active === "metas" && (
          <EditorSection title="Metas Financeiras" description="Transforme intencao em numero. Cada meta mostra quanto falta para chegar la.">
            <SmartForm onSubmit={addOrUpdateGoal} fields={[
              ["name", "Nome da meta", "text"],
              ["target", "Valor objetivo", "number"],
              ["current", "Valor atual", "number"],
              ["deadline", "Prazo", "date"],
              ["category", "Categoria", "select", "reserva,quitar divida,compra planejada,emergencia,outro"],
            ]} submit={editId ? "Salvar meta" : "Adicionar meta"} />
            <div className="goal-list">
              {data.goals.map((goal) => (
                <div className="goal-card" key={goal.id}>
                  <GoalRow goal={goal} />
                  <div className="row-actions">
                    <button onClick={() => setEditId(goal.id)}><Edit3 size={16} />Editar</button>
                    <button onClick={() => removeItem("goals", goal.id)}><Trash2 size={16} />Excluir</button>
                  </div>
                </div>
              ))}
            </div>
          </EditorSection>
        )}

        {active === "plano" && (
          <EditorSection title="Plano de 90 Dias" description="Organize tres meses de acao: cortar vazamentos, negociar dividas e montar reserva.">
            <Progress title="Progresso geral" value={planProgress} />
            <SmartForm onSubmit={addPlan} fields={[
              ["month", "Mes", "select", "1,2,3"],
              ["objective", "Objetivo", "text"],
              ["task", "Tarefa", "text"],
              ["status", "Status", "select", "nao iniciado,em andamento,concluido"],
              ["note", "Observacao", "text"],
            ]} submit="Adicionar tarefa" />
            {[1, 2, 3].map((month) => (
              <Card key={month} title={`Mes ${month}: ${month === 1 ? "Organizar e cortar vazamentos" : month === 2 ? "Pagar ou negociar dividas" : "Criar reserva e manter controle"}`} icon={CalendarCheck}>
                <div className="task-list">
                  {data.plan.filter((item) => item.month === month).map((item) => (
                    <div className="task-item" key={item.id}>
                      <span className={`pill ${item.status.replaceAll(" ", "-")}`}>{item.status}</span>
                      <strong>{item.objective}</strong>
                      <p>{item.task}</p>
                      <small>{item.note}</small>
                      <button onClick={() => removeItem("plan", item.id)}><Trash2 size={16} />Excluir</button>
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </EditorSection>
        )}

        {active === "desafio" && (
          <EditorSection title="Desafio Anti-Dívida de 7 Dias" description="Siga um passo por dia. Marque tarefas, escreva anotações e acompanhe o progresso.">
            <Progress title="Progresso dos 7 dias" value={challengeProgress} />
            <div className="challenge-grid">
              {data.challenge.map((day) => (
                <article className="challenge-card" key={day.id}>
                  <div className="challenge-head">
                    <span>Dia {day.day}</span>
                    <button className={day.completed ? "done-button" : "outline-button"} onClick={() => updateChallenge(day.id, (old) => ({ ...old, completed: !old.completed }))}>
                      {day.completed ? "Concluido" : "Marcar como concluido"}
                    </button>
                  </div>
                  <h3>{day.title}</h3>
                  <p>{day.objective}</p>
                  <div className="check-list">
                    {day.tasks.map((task, index) => (
                      <label key={task.label}>
                        <input type="checkbox" checked={task.done} onChange={() => updateChallenge(day.id, (old) => ({ ...old, tasks: old.tasks.map((oldTask, taskIndex) => taskIndex === index ? { ...oldTask, done: !oldTask.done } : oldTask) }))} />
                        {task.label}
                      </label>
                    ))}
                  </div>
                  <textarea value={day.note} placeholder="Anotacao do dia" onChange={(event) => updateChallenge(day.id, (old) => ({ ...old, note: event.target.value }))} />
                </article>
              ))}
            </div>
          </EditorSection>
        )}

        {active === "diagnostico" && (
          <EditorSection title="Diagnóstico Financeiro Inteligente" description="Leitura automática dos seus dados para indicar onde agir primeiro.">
            <div className="insight-grid">
              <Insight text={`Seu maior gasto hoje está em: ${categoryData.sort((a, b) => b.value - a.value)[0]?.name ?? "sem dados"}.`} />
              <Insight text={`Você está comprometendo ${totals.committed}% da sua renda.`} />
              <Insight text={`Seu saldo atual é ${totals.balance >= 0 ? "positivo" : "negativo"}: ${money.format(totals.balance)}.`} />
              <Insight text={`Sua dívida mais urgente é: ${urgentDebt?.creditor ?? "nenhuma cadastrada"}.`} />
              <Insight text={`Você pode começar economizando em: ${biggestVariable?.[0] ?? "uma categoria variável"}.`} />
            </div>
          </EditorSection>
        )}

        {active === "exportar" && (
          <EditorSection title="Exportacao" description="Baixe seus dados ou imprima um resumo para acompanhar fora do painel.">
            <div className="export-actions">
              <button className="primary-button" onClick={() => window.print()}><Download size={18} />Exportar resumo em PDF</button>
              <button className="primary-button blue" onClick={exportCsv}><Download size={18} />Exportar dados em CSV</button>
              <button className="danger-button" onClick={resetAll}><Trash2 size={18} />Limpar todos os dados</button>
            </div>
            <Summary totals={totals} compact />
          </EditorSection>
        )}
      </section>
    </main>
  );
}

function Onboarding({ onEnter, onReset }: { onEnter: () => void; onReset: () => void }) {
  return (
    <div className="onboarding-backdrop">
      <motion.section className="onboarding" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }}>
        <div className="onboarding-title">
          <span><PiggyBank size={22} /> Bonus premium</span>
          <h2>Bem-vindo ao Plano Anti-Dívida</h2>
          <p>Seu painel já vem preenchido com uma demonstração realista para você entender cada área antes de cadastrar sua vida financeira.</p>
        </div>
        <div className="steps">
          <Step number="1" title="Veja tudo em um lugar" text="Receitas, gastos, dívidas e metas aparecem no dashboard com gráficos." />
          <Step number="2" title="Atualize com seus dados" text="Edite os exemplos ou cadastre novas informacoes em cada area." />
          <Step number="3" title="Siga o plano" text="Use o desafio de 7 dias e o plano de 90 dias para agir sem complicar." />
        </div>
        <div className="onboarding-actions">
          <button className="primary-button" onClick={onEnter}>Entrar no Painel</button>
          <button className="danger-button" onClick={onReset}>Começar do Zero</button>
        </div>
      </motion.section>
    </div>
  );
}

function Step({ number, title, text }: { number: string; title: string; text: string }) {
  return (
    <div className="step">
      <b>{number}</b>
      <strong>{title}</strong>
      <p>{text}</p>
    </div>
  );
}

function Summary({ totals, compact = false }: { totals: ReturnType<typeof HomePageTotals>; compact?: boolean }) {
  const cards = [
    ["Receita total", money.format(totals.income), ArrowUpCircle],
    ["Despesas totais", money.format(totals.expenses), ArrowDownCircle],
    ["Saldo atual", money.format(totals.balance), Wallet],
    ["Total de dívidas", money.format(totals.debt), AlertTriangle],
    ["Economia do mes", money.format(totals.savings), PiggyBank],
    ["Renda comprometida", `${totals.committed}%`, BarChart3],
  ] as const;
  return (
    <div className={compact ? "summary-grid compact" : "summary-grid"}>
      {cards.map(([label, value, Icon]) => (
        <motion.article className="summary-card" key={label} whileHover={{ y: -3 }}>
          <Icon size={20} />
          <span>{label}</span>
          <strong>{value}</strong>
        </motion.article>
      ))}
    </div>
  );
}

function HomePageTotals() {
  return { income: 0, expenses: 0, balance: 0, debt: 0, savings: 0, committed: 0, fixed: 0, variable: 0, installments: 0 };
}

function DiagnosticBanner({ totals }: { totals: ReturnType<typeof HomePageTotals> }) {
  let text = "Parabéns: você está no caminho certo.";
  let tone = "good";
  if (totals.expenses > totals.income) {
    text = "Atenção: você está gastando mais do que ganha.";
    tone = "danger";
  } else if (totals.income && totals.expenses / totals.income > 0.8) {
    text = "Alerta: sua renda está quase toda comprometida.";
    tone = "warning";
  }
  return (
    <article className={`diagnostic ${tone}`}>
      <Sparkles size={22} />
      <div>
        <strong>Diagnóstico automático</strong>
        <p>{text}</p>
      </div>
    </article>
  );
}

function Card({ title, icon: Icon, className = "", children }: { title: string; icon: React.ElementType; className?: string; children: React.ReactNode }) {
  return (
    <section className={`card ${className}`}>
      <div className="card-title">
        <Icon size={19} />
        <h2>{title}</h2>
      </div>
      {children}
    </section>
  );
}

function EditorSection({ title, description, children }: { title: string; description: string; children: React.ReactNode }) {
  return (
    <motion.section className="editor-section" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
      <div className="section-heading">
        <h2>{title}</h2>
        <p>{description}</p>
      </div>
      {children}
    </motion.section>
  );
}

function SmartForm({ fields, submit, onSubmit }: { fields: [string, string, string, string?][]; submit: string; onSubmit: (data: FormData) => void }) {
  return (
    <form className="smart-form" onSubmit={(event) => {
      event.preventDefault();
      onSubmit(new FormData(event.currentTarget));
      event.currentTarget.reset();
    }}>
      {fields.map(([name, label, type, options]) => (
        <label key={name}>
          <span>{label}</span>
          {type === "select" ? (
            <select name={name}>
              {options?.split(",").map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
          ) : (
            <input name={name} type={type} step={type === "number" ? "0.01" : undefined} />
          )}
        </label>
      ))}
      <button className="primary-button" type="submit"><Plus size={18} />{submit}</button>
    </form>
  );
}

function DataTable<T extends { id: string; value?: number }>(
  { items, columns, onEdit, onDelete }: { items: T[]; columns: string[]; onEdit: (id: string) => void; onDelete: (id: string) => void },
) {
  return (
    <div className="table-wrap">
      <table>
        <thead>
          <tr>
            {columns.map((column) => <th key={column}>{column}</th>)}
            <th>Acoes</th>
          </tr>
        </thead>
        <tbody>
          {items.map((item) => (
            <tr key={item.id}>
              {columns.map((column) => {
                const value = item[column as keyof T];
                return <td key={column}>{column === "value" ? money.format(Number(value)) : String(value ?? "")}</td>;
              })}
              <td>
                <div className="row-actions">
                  <button onClick={() => onEdit(item.id)}><Edit3 size={15} />Editar</button>
                  <button onClick={() => onDelete(item.id)}><Trash2 size={15} />Excluir</button>
                </div>
              </td>
            </tr>
          ))}
          {!items.length && (
            <tr>
              <td colSpan={columns.length + 1}>Nenhum item cadastrado.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}

function Progress({ title, value }: { title: string; value: number }) {
  return (
    <div className="progress-block">
      <div><strong>{title}</strong><span>{value}%</span></div>
      <div className="progress-track"><i style={{ width: `${value}%` }} /></div>
    </div>
  );
}

function GoalRow({ goal }: { goal: FinancialGoal }) {
  const value = pct(goal.current, goal.target);
  return (
    <div className="goal-row">
      <div>
        <strong>{goal.name}</strong>
        <span>{goal.category} | prazo {goal.deadline || "sem prazo"}</span>
      </div>
      <Progress title={`${money.format(goal.current)} de ${money.format(goal.target)}`} value={value} />
      <p>{goalMessage(value)}</p>
    </div>
  );
}

function MiniMetric({ label, value }: { label: string; value: string }) {
  return <div className="mini-metric"><span>{label}</span><strong>{value}</strong></div>;
}

function Insight({ text }: { text: string }) {
  return <article className="insight"><Sparkles size={18} /><p>{text}</p></article>;
}

function EmptyText({ text }: { text: string }) {
  return <p className="empty-text">{text}</p>;
}

function ChartEmpty({ show }: { show: boolean }) {
  if (!show) return null;
  return <div className="chart-empty"><X size={20} />Sem dados para grafico.</div>;
}
