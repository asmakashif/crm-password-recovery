import { Suspense } from "react";
import { Building2 } from "lucide-react";
import { LoginForm } from "@/components/auth/LoginForm";

export default function LoginPage() {
  return (
    <main className="grid min-h-screen lg:grid-cols-[1.05fr_0.95fr]">
      <section className="hidden bg-slate-950 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="flex items-center gap-3"><Building2 className="text-sky-400" /><span className="font-bold">CRM Profesional</span></div>
        <div className="max-w-lg space-y-5">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-sky-400">Gestión centralizada</p>
          <h1 className="text-5xl font-bold leading-tight">Tus relaciones comerciales, siempre organizadas.</h1>
          <p className="text-lg text-slate-300">Accede a clientes, pedidos y seguimientos desde un entorno seguro.</p>
        </div>
        <p className="text-sm text-slate-500">Aplicación de demostración</p>
      </section>
      <section className="flex items-center justify-center px-5 py-12">
        <div className="w-full max-w-md space-y-8">
          <div>
            <p className="mb-3 text-sm font-bold text-sky-700 lg:hidden">CRM Profesional</p>
            <h2 className="text-3xl font-bold text-slate-950">Iniciar sesión</h2>
            <p className="mt-2 text-slate-600">Introduce tus datos para acceder al panel.</p>
          </div>
          <Suspense fallback={<p className="text-sm text-slate-600">Cargando formulario...</p>}>
            <LoginForm />
          </Suspense>
        </div>
      </section>
    </main>
  );
}
