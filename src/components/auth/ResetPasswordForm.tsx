"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import type { z } from "zod";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { resetPasswordSchema } from "@/lib/validation";
import { Alert } from "@/components/ui/Alert";
import { PasswordField } from "@/components/ui/PasswordField";

type Values = z.infer<typeof resetPasswordSchema>;
type Props = { recoverySessionVerified: boolean };

export function ResetPasswordForm({ recoverySessionVerified }: Props) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [sessionReady, setSessionReady] = useState(false);
  const [sessionError, setSessionError] = useState(
    searchParams.get("error") === "invalid_or_expired" || !recoverySessionVerified
      ? "El enlace ha caducado o no es válido. Solicita uno nuevo."
      : "",
  );
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string }>();
  const { register, handleSubmit, formState: { errors, isSubmitting } } =
    useForm<Values>({ resolver: zodResolver(resetPasswordSchema) });

  useEffect(() => {
    if (sessionError) {
      return;
    }
    const supabase = createSupabaseBrowserClient();
    Promise.all([
      supabase.auth.getSession(),
      fetch("/auth/recovery/consume", { method: "POST" }),
    ]).then(([{ data, error }, consumeResponse]) => {
      if (error || !data.session || !consumeResponse.ok) {
        setSessionError("El enlace ha caducado o no es válido. Solicita uno nuevo.");
        return;
      }
      setSessionReady(true);
    }).catch(() => {
      setSessionError("No se pudo validar el enlace. Solicita uno nuevo e inténtalo de nuevo.");
    });
  }, [recoverySessionVerified, sessionError]);

  async function onSubmit({ password }: Values) {
    setMessage(undefined);
    try {
      const supabase = createSupabaseBrowserClient();
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      if (sessionError || !session) {
        setSessionError("El enlace ha caducado o no es válido. Solicita uno nuevo.");
        return;
      }
      const { error } = await supabase.auth.updateUser({ password });
      if (error) {
        const text =
          error.code === "weak_password"
            ? "La nueva contraseña no es lo suficientemente segura. Usa al menos 8 caracteres, una mayúscula, una minúscula y un número."
            : "No se pudo actualizar la contraseña. Inténtalo de nuevo.";
        setMessage({ type: "error", text });
        return;
      }
      setMessage({ type: "success", text: "Contraseña actualizada correctamente." });
      window.setTimeout(() => router.replace("/login"), 1200);
    } catch {
      setMessage({
        type: "error",
        text: "No se pudo validar el enlace o actualizar la contraseña. Inténtalo de nuevo.",
      });
    }
  }

  if (sessionError) return <Alert type="error">{sessionError}</Alert>;
  if (!sessionReady) return <p className="text-sm text-slate-600">Validando enlace de recuperación...</p>;

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {message && <Alert type={message.type}>{message.text}</Alert>}
      <PasswordField id="password" label="Nueva contraseña" autoComplete="new-password" error={errors.password?.message} {...register("password")} />
      <PasswordField id="confirmPassword" label="Confirmar contraseña" autoComplete="new-password" error={errors.confirmPassword?.message} {...register("confirmPassword")} />
      <button disabled={isSubmitting} className="h-12 w-full rounded-xl bg-sky-700 text-sm font-bold text-white transition hover:bg-sky-800 disabled:opacity-60">
        {isSubmitting ? "Actualizando..." : "Actualizar contraseña"}
      </button>
    </form>
  );
}
