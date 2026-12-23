import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";

const resetPasswordForEmail = vi.fn();

vi.mock("@/lib/supabase/client", () => ({
  createSupabaseBrowserClient: () => ({
    auth: { resetPasswordForEmail },
  }),
}));

describe("ForgotPasswordForm", () => {
  beforeEach(() => resetPasswordForEmail.mockReset());

  it("valida el correo vacío", async () => {
    render(<ForgotPasswordForm />);
    await userEvent.click(screen.getByRole("button", { name: "Enviar enlace de recuperación" }));
    expect(await screen.findByText("El correo electrónico es obligatorio.")).toBeInTheDocument();
  });

  it("solicita el enlace sin revelar si existe la cuenta", async () => {
    resetPasswordForEmail.mockResolvedValue({ error: null });
    render(<ForgotPasswordForm />);
    await userEvent.type(screen.getByLabelText("Correo electrónico"), "crm@example.com");
    await userEvent.click(screen.getByRole("button", { name: "Enviar enlace de recuperación" }));
    expect(resetPasswordForEmail).toHaveBeenCalled();
    expect(await screen.findByRole("alert")).toHaveTextContent("Si existe una cuenta asociada");
  });

  it("muestra un error en español si Supabase rechaza la solicitud", async () => {
    resetPasswordForEmail.mockResolvedValue({ error: new Error("SMTP failure") });
    render(<ForgotPasswordForm />);
    await userEvent.type(screen.getByLabelText("Correo electrónico"), "crm@example.com");
    await userEvent.click(screen.getByRole("button", { name: "Enviar enlace de recuperación" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No se pudo enviar el enlace.",
    );
  });
});
