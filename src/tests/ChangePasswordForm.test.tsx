import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ChangePasswordForm } from "@/components/auth/ChangePasswordForm";

const signInWithPassword = vi.fn();
const updateUser = vi.fn();

vi.mock("@/lib/supabase/client", () => ({
  createSupabaseBrowserClient: () => ({
    auth: { signInWithPassword, updateUser },
  }),
}));

describe("ChangePasswordForm", () => {
  beforeEach(() => {
    signInWithPassword.mockReset();
    updateUser.mockReset();
  });

  async function fillForm(currentPassword: string, password: string) {
    await userEvent.type(screen.getByLabelText("Contraseña actual"), currentPassword);
    await userEvent.type(screen.getByLabelText("Nueva contraseña"), password);
    await userEvent.type(screen.getByLabelText("Confirmar nueva contraseña"), password);
    await userEvent.click(screen.getByRole("button", { name: "Actualizar contraseña" }));
  }

  it("no actualiza cuando la contraseña actual es incorrecta", async () => {
    signInWithPassword.mockResolvedValue({
      data: { user: null },
      error: new Error("Invalid login credentials"),
    });
    render(<ChangePasswordForm email="crm@example.com" userId="usuario-1" />);

    await fillForm("Incorrecta123", "NuevaClave123");

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "La contraseña actual no es correcta.",
    );
    expect(updateUser).not.toHaveBeenCalled();
  });

  it("valida la contraseña actual antes de llamar a updateUser", async () => {
    signInWithPassword.mockResolvedValue({
      data: { user: { id: "usuario-1" } },
      error: null,
    });
    updateUser.mockResolvedValue({ error: null });
    render(<ChangePasswordForm email="crm@example.com" userId="usuario-1" />);

    await fillForm("Actual123", "NuevaClave123");

    expect(signInWithPassword).toHaveBeenCalledWith({
      email: "crm@example.com",
      password: "Actual123",
    });
    expect(updateUser).toHaveBeenCalledWith({ password: "NuevaClave123" });
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Contraseña cambiada correctamente.",
    );
  });

  it("muestra en español el rechazo de contraseña débil de Supabase", async () => {
    signInWithPassword.mockResolvedValue({
      data: { user: { id: "usuario-1" } },
      error: null,
    });
    updateUser.mockResolvedValue({ error: { code: "weak_password" } });
    render(<ChangePasswordForm email="crm@example.com" userId="usuario-1" />);

    await fillForm("Actual123", "NuevaClave123");

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "La nueva contraseña no es lo suficientemente segura.",
    );
    expect(updateUser).toHaveBeenCalledWith({ password: "NuevaClave123" });
  });

  it("no intenta autenticar con una contraseña nueva débil", async () => {
    render(<ChangePasswordForm email="crm@example.com" userId="usuario-1" />);

    await fillForm("Actual123", "débil");

    expect(await screen.findByText("La contraseña debe tener al menos 8 caracteres."))
      .toBeInTheDocument();
    expect(signInWithPassword).not.toHaveBeenCalled();
    expect(updateUser).not.toHaveBeenCalled();
  });
});
