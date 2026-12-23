import Link from "next/link";
import { Suspense } from "react";
import { cookies } from "next/headers";
import { KeyRound } from "lucide-react";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";
import { PASSWORD_RECOVERY_COOKIE } from "@/lib/supabase/recovery-cookie";

export default async function ResetPasswordPage() {
  const cookieStore = await cookies();
  const recoverySessionVerified =
    cookieStore.get(PASSWORD_RECOVERY_COOKIE)?.value === "verified";

  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 px-5 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/60 sm:p-8">
        <div className="mb-7">
          <div className="mb-5 grid size-12 place-items-center rounded-xl bg-sky-100 text-sky-700"><KeyRound /></div>
          <h1 className="text-3xl font-bold text-slate-950">Crear nueva contraseña</h1>
          <p className="mt-2 text-sm text-slate-600">Elige una contraseña segura que no hayas utilizado antes.</p>
        </div>
        <Suspense fallback={<p className="text-sm text-slate-600">Validando enlace de recuperación...</p>}>
          <ResetPasswordForm recoverySessionVerified={recoverySessionVerified} />
        </Suspense>
        <Link href="/login" className="mt-6 block text-center text-sm font-semibold text-slate-600 hover:text-slate-950">Volver a iniciar sesión</Link>
      </div>
    </main>
  );
}
