import { redirect } from "next/navigation";
import { UserRound } from "lucide-react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { ChangePasswordForm } from "@/components/auth/ChangePasswordForm";

export default async function ProfilePage() {
  const supabase = await createSupabaseServerClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  return (
    <main className="flex min-h-screen flex-col bg-slate-50 lg:flex-row">
      <Sidebar />
      <section className="min-w-0 flex-1 p-4 sm:p-6 md:p-8">
        <header className="mb-8">
          <p className="text-sm font-semibold text-sky-700">Cuenta</p>
          <h1 className="mt-1 text-3xl font-bold text-slate-950">Configuración del perfil</h1>
        </header>
        <div className="grid max-w-5xl gap-6 xl:grid-cols-[0.7fr_1.3fr]">
          <article className="h-fit rounded-2xl border border-slate-200 bg-white p-6">
            <div className="mb-5 grid size-14 place-items-center rounded-full bg-sky-100 text-sky-700"><UserRound /></div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Correo electrónico</p>
            <p className="mt-2 break-all font-bold text-slate-900">{user.email}</p>
            <div className="mt-5 border-t border-slate-200 pt-5">
              <p className="text-xs font-bold uppercase tracking-wider text-slate-400">Estado</p>
              <p className="mt-2 text-sm font-semibold text-emerald-700">Cuenta autenticada</p>
            </div>
          </article>
          <article className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-xl font-bold text-slate-950">Cambiar contraseña</h2>
            <p className="mb-6 mt-2 text-sm text-slate-600">Confirma tu contraseña actual y elige una nueva contraseña segura.</p>
            <ChangePasswordForm email={user.email ?? ""} userId={user.id} />
          </article>
        </div>
      </section>
    </main>
  );
}
