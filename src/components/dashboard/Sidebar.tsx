import Link from "next/link";
import { Building2, CalendarClock, LayoutDashboard, Settings, Users } from "lucide-react";
import { LogoutButton } from "@/components/auth/LogoutButton";

export function Sidebar() {
  const links = [
    { href: "/dashboard", label: "Panel", icon: LayoutDashboard },
    { href: "/dashboard#clientes", label: "Clientes", icon: Users },
    { href: "/dashboard#pedidos", label: "Pedidos", icon: Building2 },
    { href: "/dashboard#seguimientos", label: "Seguimientos", icon: CalendarClock },
    { href: "/profile", label: "Perfil y contraseña", icon: Settings },
  ];

  return (
    <aside className="w-full shrink-0 border-b border-slate-200 bg-white p-3 sm:p-5 lg:w-64 lg:border-b-0 lg:border-r">
      <div className="mb-4 flex items-center gap-3 px-2 lg:mb-8 lg:px-3">
        <div className="grid size-10 place-items-center rounded-xl bg-sky-700 text-lg font-bold text-white">C</div>
        <div>
          <p className="font-bold text-slate-950">CRM de muestra</p>
          <p className="text-xs text-slate-500">Datos de demostración</p>
        </div>
      </div>
      <nav aria-label="Navegación principal" className="grid grid-cols-2 gap-1 sm:flex sm:flex-wrap lg:block lg:space-y-1">
        {links.map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} className="flex min-w-0 items-center gap-2 rounded-lg px-2 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-100 hover:text-slate-950 sm:gap-3 sm:px-3">
            <Icon size={18} className="shrink-0" />
            {label}
          </Link>
        ))}
      </nav>
      <div className="mt-3 border-t border-slate-200 pt-2 lg:mt-8 lg:pt-4">
        <LogoutButton />
      </div>
    </aside>
  );
}
