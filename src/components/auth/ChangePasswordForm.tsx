"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import type { z } from "zod";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import { changePasswordSchema } from "@/lib/validation";
import { Alert } from "@/components/ui/Alert";
import { PasswordField } from "@/components/ui/PasswordField";

type Props = { email: string; userId: string };
type Values = z.infer<typeof changePasswordSchema>;

export function ChangePasswordForm({ email, userId }: Props) {
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string }>();
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } =
    useForm<Values>({ resolver: zodResolver(changePasswordSchema) });

  async function onSubmit(values: Values) {
    setMessage(undefined);
    try {
      const supabase = createSupabaseBrowserClient();
      const { data, error: authError } = await supabase.auth.signInWithPassword({
        email,
        password: values.currentPassword,
      });
      if (authError || data.user?.id !== userId) {
        setMessage({ type: "error", text: "La contraseña actual no es correcta." });
        return;
      }

      const { error } = await supabase.auth.updateUser({ password: values.password });
      if (error) {
        const text =
          error.code === "weak_password"
            ? "La nueva contraseña no es lo suficientemente segura. Usa al menos 8 caracteres, una mayúscula, una minúscula y un número."
            : error.code === "reauthentication_needed"
              ? "Se necesita una verificación adicional antes de cambiar la contraseña. Inténtalo de nuevo o restablécela por correo."
              : "No se pudo actualizar la contraseña. Inténtalo de nuevo.";
        setMessage({ type: "error", text });
        return;
      }

      reset();
      setMessage({ type: "success", text: "Contraseña cambiada correctamente." });
    } catch {
      setMessage({
        type: "error",
        text: "No se pudo verificar la cuenta o actualizar la contraseña. Inténtalo de nuevo.",
      });
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {message && <Alert type={message.type}>{message.text}</Alert>}
      <PasswordField id="currentPassword" label="Contraseña actual" autoComplete="current-password" error={errors.currentPassword?.message} {...register("currentPassword")} />
      <PasswordField id="password" label="Nueva contraseña" autoComplete="new-password" error={errors.password?.message} {...register("password")} />
      <PasswordField id="confirmPassword" label="Confirmar nueva contraseña" autoComplete="new-password" error={errors.confirmPassword?.message} {...register("confirmPassword")} />
      <button disabled={isSubmitting} className="h-12 rounded-xl bg-sky-700 px-5 text-sm font-bold text-white transition hover:bg-sky-800 disabled:opacity-60">
        {isSubmitting ? "Actualizando..." : "Actualizar contraseña"}
      </button>
    </form>
  );
}
