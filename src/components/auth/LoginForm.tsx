"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { loginSchema } from "@/lib/validation";
import { Alert } from "@/components/ui/Alert";
import { PasswordField } from "@/components/ui/PasswordField";
import Link from "next/link";

type Values = z.infer<typeof loginSchema>;

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string }>();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<Values>({ resolver: zodResolver(loginSchema) });

  async function onSubmit(values: Values) {
    setMessage(undefined);
    try {
      const supabase = createSupabaseBrowserClient();
      const { error } = await supabase.auth.signInWithPassword(values);
      if (error) {
        setMessage({ type: "error", text: "El correo o la contraseña no son válidos." });
        return;
      }
      setMessage({ type: "success", text: "Sesión iniciada correctamente." });
      router.refresh();
      const next = searchParams.get("next");
      const destination =
        next?.startsWith("/") && !next.startsWith("//") && !next.includes("\\")
          ? next
          : "/dashboard";
      router.push(destination);
    } catch {
      setMessage({
        type: "error",
        text: "No se pudo iniciar sesión. Comprueba tu conexión e inténtalo de nuevo.",
      });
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
      <PasswordField id="password" label="Contraseña" autoComplete="current-password" error={errors.password?.message} {...register("password")} />
      <div className="flex justify-end">
        <Link href="/forgot-password" className="text-sm font-semibold text-sky-700 hover:text-sky-900">¿Olvidaste tu contraseña?</Link>
      </div>
      <button disabled={isSubmitting} className="h-12 w-full rounded-xl bg-sky-700 text-sm font-bold text-white transition hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-60">
        {isSubmitting ? "Iniciando sesión..." : "Iniciar sesión"}
      </button>
    </form>
  );
}
