import { describe, expect, it } from "vitest";
import {
  changePasswordSchema,
  loginSchema,
  recoverySchema,
  resetPasswordSchema,
} from "@/lib/validation";

describe("validación de formularios", () => {
  it("rechaza el inicio de sesión con datos vacíos", () => {
    expect(loginSchema.safeParse({ email: "", password: "" }).success).toBe(false);
  });

  it("acepta un inicio de sesión válido", () => {
    expect(loginSchema.safeParse({ email: "crm@example.com", password: "secreto" }).success).toBe(true);
  });

  it("valida el correo de recuperación", () => {
    expect(recoverySchema.safeParse({ email: "crm@example.com" }).success).toBe(true);
    expect(recoverySchema.safeParse({ email: "incorrecto" }).success).toBe(false);
  });

  it("rechaza contraseñas débiles y diferentes", () => {
    expect(resetPasswordSchema.safeParse({
      password: "123",
      confirmPassword: "456",
    }).success).toBe(false);

    expect(resetPasswordSchema.safeParse({
      password: "NuevaClave123",
      confirmPassword: "OtraClave123",
    }).success).toBe(false);
  });

  it("acepta una nueva contraseña fuerte", () => {
    expect(resetPasswordSchema.safeParse({
      password: "NuevaClave123",
      confirmPassword: "NuevaClave123",
    }).success).toBe(true);
  });

  it("requiere una contraseña actual y una nueva diferente", () => {
    expect(changePasswordSchema.safeParse({
      currentPassword: "ClaveActual123",
      password: "ClaveActual123",
      confirmPassword: "ClaveActual123",
    }).success).toBe(false);
  });
});
