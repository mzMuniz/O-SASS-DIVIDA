import LoginForm from "@/components/LoginForm";
import { Suspense } from "react";

export default function LoginPage() {
  return (
    <Suspense fallback={<main className="loading">Carregando login...</main>}>
      <LoginForm />
    </Suspense>
  );
}
