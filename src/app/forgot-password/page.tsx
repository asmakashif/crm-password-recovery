import Link from "next/link";
import { ArrowLeft, KeyRound } from "lucide-react";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

export default function ForgotPasswordPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 px-5 py-12">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/60 sm:p-8">
        <div className="mb-7">
          <div className="mb-5 grid size-12 place-items-center rounded-xl bg-sky-100 text-sky-700"><KeyRound /></div>
          <h1 className="text-3xl font-bold text-slate-950">Recuperar contraseña</h1>
          <p className="mt-2 text-sm text-slate-600">Introducirás tu correo y te enviaremos un enlace seguro.</p>
        </div>
        <ForgotPasswordForm />
        <Link href="/login" className="mt-6 flex items-center justify-center gap-2 text-sm font-semibold text-slate-600 hover:text-slate-950">
          <ArrowLeft size={16} /> Volver a iniciar sesión
        </Link>
      </div>
    </main>
  );
}
