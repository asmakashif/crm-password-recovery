import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { LoginForm } from "@/components/auth/LoginForm";

const signInWithPassword = vi.fn();
const replace = vi.fn();
const refresh = vi.fn();

vi.mock("@/lib/supabase/client", () => ({
  createSupabaseBrowserClient: () => ({
    auth: { signInWithPassword },
  }),
}));

vi.mock("next/navigation", () => ({
  useRouter: () => ({ replace, refresh }),
  useSearchParams: () => ({ get: () => null }),
}));

describe("LoginForm", () => {
  beforeEach(() => {
    signInWithPassword.mockReset();
    replace.mockReset();
    refresh.mockReset();
  });

  it("muestra validaciones cuando los campos están vacíos", async () => {
    render(<LoginForm />);
    await userEvent.click(screen.getByRole("button", { name: "Iniciar sesión" }));
    expect(await screen.findByText("El correo electrónico es obligatorio.")).toBeInTheDocument();
  });

  it("inicia sesión y reemplaza la ruta por el dashboard", async () => {
    signInWithPassword.mockResolvedValue({ error: null });
    render(<LoginForm />);
    await userEvent.type(screen.getByLabelText("Correo electrónico"), "crm@example.com");
    await userEvent.type(screen.getByLabelText("Contraseña"), "ClaveSegura123");
    await userEvent.click(screen.getByRole("button", { name: "Iniciar sesión" }));
    expect(signInWithPassword).toHaveBeenCalledWith({
      email: "crm@example.com",
      password: "ClaveSegura123",
    });
    expect(replace).toHaveBeenCalledWith("/dashboard");
    expect(refresh).not.toHaveBeenCalled();
  });

  it("muestra un error para credenciales inválidas", async () => {
    signInWithPassword.mockResolvedValue({ error: new Error("Credenciales inválidas") });
    render(<LoginForm />);
    await userEvent.type(screen.getByLabelText("Correo electrónico"), "crm@example.com");
    await userEvent.type(screen.getByLabelText("Contraseña"), "ClaveSegura123");
    await userEvent.click(screen.getByRole("button", { name: "Iniciar sesión" }));
    expect(await screen.findByRole("alert")).toHaveTextContent("correo o la contraseña no son válidos");
    expect(replace).not.toHaveBeenCalled();
  });
});
