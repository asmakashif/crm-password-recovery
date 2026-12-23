import { redirect } from "next/navigation";
import {
  BriefcaseBusiness,
  CalendarClock,
  CircleDollarSign,
  Users,
} from "lucide-react";
import { Sidebar } from "@/components/dashboard/Sidebar";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  dashboardMetrics,
  demoClients,
  demoFollowUps,
  demoOrders,
} from "@/lib/demo-data";

export default async function DashboardPage() {
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const icons = [Users, BriefcaseBusiness, CircleDollarSign, CalendarClock];

  return (
    <main className="flex min-h-screen flex-col bg-slate-50 lg:flex-row">
      <Sidebar />
      <section className="min-w-0 flex-1 p-4 sm:p-6 md:p-8">
        <header className="mb-8 flex min-w-0 items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-sm font-semibold text-sky-700">Resumen general</p>
            <h1 className="mt-1 text-2xl font-bold text-slate-950 sm:text-3xl">
              Bienvenido al CRM
            </h1>
          </div>
          <div className="hidden max-w-[45%] truncate rounded-full bg-sky-100 px-4 py-2 text-sm font-semibold text-sky-800 sm:block">
            {user.email}
          </div>
        </header>

        <p className="mb-4 text-xs font-medium text-slate-500">
          Cifras y registros de demostración; no son datos guardados en una base de datos.
        </p>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {dashboardMetrics.map(({ label, value, detail }, index) => {
            const Icon = icons[index];
            const colors = [
              "bg-sky-100 text-sky-700",
              "bg-violet-100 text-violet-700",
              "bg-emerald-100 text-emerald-700",
              "bg-amber-100 text-amber-700",
            ];

            return (
              <article
                key={label}
                className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div
                  className={`mb-5 grid size-11 place-items-center rounded-xl ${colors[index]}`}
                >
                  <Icon size={21} />
                </div>
                <p className="text-sm font-semibold text-slate-500">{label}</p>
                <p className="mt-1 break-words text-2xl font-bold text-slate-950">
                  {value}
                </p>
                <p className="mt-2 text-xs text-slate-400">{detail}</p>
              </article>
            );
          })}
        </div>

        <div className="mt-6 grid min-w-0 gap-6 xl:grid-cols-2">
          <article
            id="clientes"
            className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5"
          >
            <h2 className="mb-4 font-bold text-slate-950">Clientes recientes</h2>
            <div className="space-y-3">
              {demoClients.map(({ name, status }) => (
                <div
                  key={name}
                  className="flex min-w-0 items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="break-words text-sm font-bold text-slate-800">{name}</p>
                    <p className="text-xs text-slate-500">Registro demostrativo</p>
                  </div>
                  <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-1 text-xs font-bold text-emerald-700">
                    {status}
                  </span>
                </div>
              ))}
            </div>
          </article>

          <article
            id="pedidos"
            className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5"
          >
            <h2 className="mb-4 font-bold text-slate-950">Pedidos recientes</h2>
            <div className="space-y-3">
              {demoOrders.map(({ name, amount, status }) => (
                <div
                  key={name}
                  className="flex min-w-0 items-center justify-between gap-3 rounded-xl bg-slate-50 px-4 py-3"
                >
                  <div className="min-w-0">
                    <p className="break-words text-sm font-bold text-slate-800">{name}</p>
                    <p className="text-xs text-slate-500">{amount} · {status}</p>
                  </div>
                  <BriefcaseBusiness
                    aria-hidden="true"
                    className="shrink-0 text-slate-400"
                    size={18}
                  />
                </div>
              ))}
            </div>
          </article>

          <article
            id="seguimientos"
            className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 xl:col-span-2"
          >
            <h2 className="mb-4 font-bold text-slate-950">Próximos seguimientos</h2>
            <div className="grid gap-4 sm:grid-cols-3">
              {demoFollowUps.map(({ name, when }) => (
                <div key={name} className="min-w-0 rounded-xl bg-slate-50 p-4">
                  <p className="break-words text-sm font-bold text-slate-800">{name}</p>
                  <p className="mt-1 text-sm text-slate-500">{when} · Demostración</p>
                </div>
              ))}
            </div>
          </article>
        </div>
      </section>
    </main>
  );
}
