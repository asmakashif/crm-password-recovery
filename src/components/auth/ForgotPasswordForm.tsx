"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { recoverySchema } from "@/lib/validation";
import { Alert } from "@/components/ui/Alert";

type Values = z.infer<typeof recoverySchema>;

export function ForgotPasswordForm() {
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string }>();
  const { register, handleSubmit, formState: { errors, isSubmitting } } =
    useForm<Values>({ resolver: zodResolver(recoverySchema) });

  async function onSubmit({ email }: Values) {
    setMessage(undefined);
    try {
      const origin = window.location.origin;
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${origin}/auth/callback?next=/reset-password`,
      });
      if (error) {
        setMessage({ type: "error", text: "No se pudo enviar el enlace. Inténtalo de nuevo." });
        return;
      }
      setMessage({
        type: "success",
        text: "Si existe una cuenta asociada a este correo, recibirás un enlace de recuperación.",
      });
    } catch {
      setMessage({ type: "error", text: "No se pudo enviar el enlace. Inténtalo de nuevo." });
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {message && <Alert type={message.type}>{message.text}</Alert>}
      <div className="space-y-2">
        <label htmlFor="email" className="block text-sm font-semibold text-slate-700">Correo electrónico</label>
        <input id="email" type="email" autoComplete="email" {...register("email")}
          className="h-12 w-full rounded-xl border border-slate-300 px-4 outline-none transition focus:border-sky-600 focus:ring-4 focus:ring-sky-100" />
        {errors.email && <p className="text-sm font-medium text-red-600">{errors.email.message}</p>}
      </div>
      <button disabled={isSubmitting} className="h-12 w-full rounded-xl bg-sky-700 text-sm font-bold text-white transition hover:bg-sky-800 disabled:opacity-60">
        {isSubmitting ? "Enviando..." : "Enviar enlace de recuperación"}
      </button>
    </form>
  );
}
