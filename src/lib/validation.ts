import { z } from "zod";

export const emailSchema = z
  .string()
  .trim()
  .min(1, "El correo electrónico es obligatorio.")
  .email("Introduce un correo electrónico válido.");

export const passwordSchema = z
  .string()
  .min(8, "La contraseña debe tener al menos 8 caracteres.")
  .regex(/[A-Z]/, "Incluye al menos una letra mayúscula.")
  .regex(/[a-z]/, "Incluye al menos una letra minúscula.")
  .regex(/[0-9]/, "Incluye al menos un número.");

export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, "La contraseña es obligatoria."),
});

export const recoverySchema = z.object({
  email: emailSchema,
});

export const resetPasswordSchema = z
  .object({
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Confirma la nueva contraseña."),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Las contraseñas no coinciden.",
  });

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "La contraseña actual es obligatoria."),
    password: passwordSchema,
    confirmPassword: z.string().min(1, "Confirma la nueva contraseña."),
  })
  .refine((values) => values.password !== values.currentPassword, {
    path: ["password"],
    message: "La nueva contraseña debe ser diferente de la actual.",
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ["confirmPassword"],
    message: "Las contraseñas no coinciden.",
  });
